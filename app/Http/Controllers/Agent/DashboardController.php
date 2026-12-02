<?php

namespace App\Http\Controllers\Agent;

use App\Enums\ReservationStatus;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Book;
use App\Models\Copy;
use App\Models\Loan;
use App\Models\Reservation;
use App\Models\User;
use App\Services\LibraryService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(LibraryService $library): Response
    {
        $library->expireReservations();

        return Inertia::render('agent/dashboard', [
            'stats' => [
                'pending' => Reservation::where('status', ReservationStatus::Pending->value)->count(),
                'to_pickup' => Reservation::where('status', ReservationStatus::Validated->value)->count(),
                'active_loans' => Loan::active()->count(),
                'due_today' => Loan::active()->whereDate('due_at', today())->count(),
                'overdue' => Loan::overdue()->count(),
                'books' => Book::count(),
                'copies' => Copy::count(),
                'readers' => User::readers()->count(),
            ],
            'pending' => Reservation::where('status', ReservationStatus::Pending->value)
                ->with(['user.service', 'book' => fn ($q) => $q->withAvailability()])
                ->oldest()->limit(6)->get(),
            'toPickup' => Reservation::where('status', ReservationStatus::Validated->value)
                ->with('user', 'book', 'copy')
                ->orderBy('pickup_deadline')->limit(5)->get(),
            'overdue' => Loan::overdue()->with('user.service', 'copy.book')->orderBy('due_at')->limit(6)->get(),
            'dueSoon' => Loan::active()->whereBetween('due_at', [today(), today()->addDays(2)])
                ->with('user', 'copy.book')->orderBy('due_at')->limit(6)->get(),
            'activity' => ActivityLog::with('user:id,name')->latest('id')->limit(8)->get(),
        ]);
    }
}
