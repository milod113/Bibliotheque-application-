<?php

namespace App\Services;

use App\Enums\CopyStatus;
use App\Enums\ReservationStatus;
use App\Exceptions\LibraryException;
use App\Models\ActivityLog;
use App\Models\Book;
use App\Models\Copy;
use App\Models\Loan;
use App\Models\Reservation;
use App\Models\Setting;
use App\Models\User;
use App\Notifications\ReservationUpdated;
use Illuminate\Support\Facades\DB;

/**
 * All the library's business rules live here, so controllers stay thin
 * and the rules are easy to test.
 */
class LibraryService
{
    public function ensureCanBorrow(User $reader): void
    {
        if (! $reader->is_active) {
            throw new LibraryException('Ce compte lecteur est désactivé.');
        }

        if ($reader->hasOverdueLoans()) {
            throw new LibraryException('Vous avez un livre en retard. Rendez-le avant de réserver à nouveau.');
        }

        $max = Setting::int('max_books');
        if ($reader->activeBooksCount() >= $max) {
            throw new LibraryException('Limite atteinte : :max livres maximum (réservations et prêts en cours).', ['max' => $max]);
        }
    }

    public function reserve(User $reader, Book $book, ?string $note = null): Reservation
    {
        return DB::transaction(function () use ($reader, $book, $note) {
            $this->ensureCanBorrow($reader);

            $alreadyHas = $reader->reservations()
                ->where('book_id', $book->id)
                ->whereIn('status', ReservationStatus::active())
                ->exists()
                || $reader->loans()->active()->whereHas('copy', fn ($q) => $q->where('book_id', $book->id))->exists();

            if ($alreadyHas) {
                throw new LibraryException('Vous avez déjà ce livre en réservation ou en prêt.');
            }

            if (! $book->copies()->where('status', CopyStatus::Available->value)->exists()) {
                throw new LibraryException("Aucun exemplaire n'est disponible pour le moment.");
            }

            $reservation = $reader->reservations()->create([
                'book_id' => $book->id,
                'status' => ReservationStatus::Pending,
                'reader_note' => $note,
            ]);

            ActivityLog::record('reservation.created', $reservation);

            return $reservation;
        });
    }

    public function cancel(Reservation $reservation): void
    {
        if (! in_array($reservation->status->value, ReservationStatus::active(), true)) {
            throw new LibraryException('Cette réservation ne peut plus être annulée.');
        }

        DB::transaction(function () use ($reservation) {
            $this->releaseCopy($reservation);
            $reservation->update(['status' => ReservationStatus::Cancelled, 'cancelled_at' => now()]);
            ActivityLog::record('reservation.cancelled', $reservation);
        });
    }

    public function validate(Reservation $reservation, User $agent, ?Copy $copy = null): void
    {
        if ($reservation->status !== ReservationStatus::Pending) {
            throw new LibraryException('Seule une réservation en attente peut être validée.');
        }

        DB::transaction(function () use ($reservation, $agent, $copy) {
            $copy ??= $reservation->book->copies()
                ->where('status', CopyStatus::Available->value)
                ->lockForUpdate()
                ->first();

            if (! $copy || $copy->book_id !== $reservation->book_id || $copy->status !== CopyStatus::Available) {
                throw new LibraryException("Aucun exemplaire n'est disponible pour le moment.");
            }

            $copy->update(['status' => CopyStatus::Reserved]);

            $reservation->update([
                'status' => ReservationStatus::Validated,
                'copy_id' => $copy->id,
                'validated_by' => $agent->id,
                'validated_at' => now(),
                'pickup_deadline' => now()->addHours(Setting::int('pickup_hours')),
            ]);

            ActivityLog::record('reservation.validated', $reservation);
        });

        $reservation->user->notify(new ReservationUpdated($reservation->fresh(['book'])));
    }

    public function reject(Reservation $reservation, ?string $reason): void
    {
        if (! in_array($reservation->status->value, ReservationStatus::active(), true)) {
            throw new LibraryException('Cette réservation ne peut plus être refusée.');
        }

        DB::transaction(function () use ($reservation, $reason) {
            $this->releaseCopy($reservation);
            $reservation->update(['status' => ReservationStatus::Rejected, 'reject_reason' => $reason]);
            ActivityLog::record('reservation.rejected', $reservation);
        });

        $reservation->user->notify(new ReservationUpdated($reservation->fresh(['book'])));
    }

    /** The reader picks up the book reserved for them. */
    public function lendReservation(Reservation $reservation, User $agent): Loan
    {
        if ($reservation->status !== ReservationStatus::Validated || ! $reservation->copy) {
            throw new LibraryException('La réservation doit être validée avant la remise du livre.');
        }

        return DB::transaction(function () use ($reservation, $agent) {
            $loan = $this->createLoan($reservation->user, $reservation->copy, $agent, $reservation);
            $reservation->update(['status' => ReservationStatus::Loaned]);

            return $loan;
        });
    }

    /** Direct loan at the counter, without a prior reservation. */
    public function lendDirect(User $reader, Copy $copy, User $agent): Loan
    {
        if ($copy->status !== CopyStatus::Available) {
            throw new LibraryException("Cet exemplaire n'est pas disponible.");
        }

        return DB::transaction(function () use ($reader, $copy, $agent) {
            $this->ensureCanBorrow($reader);

            return $this->createLoan($reader, $copy, $agent);
        });
    }

    public function returnLoan(Loan $loan, User $agent, ?string $condition = null): void
    {
        if ($loan->returned_at !== null) {
            throw new LibraryException('Ce prêt est déjà clôturé.');
        }

        DB::transaction(function () use ($loan, $agent, $condition) {
            $loan->update([
                'returned_at' => now(),
                'returned_to' => $agent->id,
                'return_condition' => $condition,
            ]);

            $copyUpdate = ['status' => $condition === 'damaged' ? CopyStatus::Maintenance : CopyStatus::Available];
            if ($condition) {
                $copyUpdate['condition'] = $condition;
            }
            $loan->copy->update($copyUpdate);

            $loan->reservation?->update(['status' => ReservationStatus::Returned]);

            ActivityLog::record('loan.returned', $loan);
        });
    }

    public function renew(Loan $loan): void
    {
        if ($loan->returned_at !== null) {
            throw new LibraryException('Ce prêt est déjà clôturé.');
        }
        if ($loan->renewed_count >= 1) {
            throw new LibraryException('Ce prêt a déjà été prolongé une fois.');
        }
        if ($loan->is_overdue) {
            throw new LibraryException('Un prêt en retard ne peut pas être prolongé.');
        }

        $waiting = Reservation::query()
            ->where('book_id', $loan->copy->book_id)
            ->where('status', ReservationStatus::Pending->value)
            ->exists();

        if ($waiting && ! $loan->copy->book->copies()->where('status', CopyStatus::Available->value)->exists()) {
            throw new LibraryException("D'autres lecteurs attendent ce livre : prolongation impossible.");
        }

        $loan->update([
            'due_at' => $loan->due_at->copy()->addDays(Setting::int('renew_days')),
            'renewed_count' => $loan->renewed_count + 1,
        ]);

        ActivityLog::record('loan.renewed', $loan);
    }

    /** Validated reservations not picked up in time free their copy. Returns how many expired. */
    public function expireReservations(): int
    {
        $expired = Reservation::query()
            ->where('status', ReservationStatus::Validated->value)
            ->where('pickup_deadline', '<', now())
            ->with('copy')
            ->get();

        foreach ($expired as $reservation) {
            DB::transaction(function () use ($reservation) {
                $this->releaseCopy($reservation);
                $reservation->update(['status' => ReservationStatus::Expired]);
            });
        }

        return $expired->count();
    }

    private function createLoan(User $reader, Copy $copy, User $agent, ?Reservation $reservation = null): Loan
    {
        $copy->update(['status' => CopyStatus::Loaned]);

        $loan = Loan::create([
            'reservation_id' => $reservation?->id,
            'user_id' => $reader->id,
            'copy_id' => $copy->id,
            'loaned_by' => $agent->id,
            'loaned_at' => now(),
            'due_at' => today()->addDays(Setting::int('loan_days')),
        ]);

        ActivityLog::record('loan.created', $loan);

        return $loan;
    }

    private function releaseCopy(Reservation $reservation): void
    {
        if ($reservation->copy && $reservation->copy->status === CopyStatus::Reserved) {
            $reservation->copy->update(['status' => CopyStatus::Available]);
        }
    }
}
