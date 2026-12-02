<?php

namespace App\Http\Controllers\Agent;

use App\Http\Controllers\Controller;
use App\Models\Copy;
use App\Models\Reservation;
use App\Services\LibraryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReservationController extends Controller
{
    public function __construct(private LibraryService $library) {}

    public function index(Request $request): Response
    {
        $this->library->expireReservations();

        $status = $request->input('statut', 'pending');
        $q = $request->input('q');

        $reservations = Reservation::query()
            ->with(['user.service', 'book' => fn ($b) => $b->withAvailability()->with('category'), 'copy', 'validator:id,name'])
            ->when($status !== 'all', fn ($query) => $query->where('status', $status))
            ->when($q, fn ($query) => $query->where(function ($w) use ($q) {
                $w->whereHas('user', fn ($u) => $u->where('name', 'like', "%{$q}%")->orWhere('matricule', 'like', "%{$q}%"))
                    ->orWhereHas('book', fn ($b) => $b->where('title', 'like', "%{$q}%"));
            }))
            ->orderBy($status === 'validated' ? 'pickup_deadline' : 'created_at', $status === 'pending' || $status === 'validated' ? 'asc' : 'desc')
            ->paginate(15)->withQueryString();

        $counts = Reservation::selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return Inertia::render('agent/reservations', [
            'reservations' => $reservations,
            'counts' => $counts,
            'filters' => ['statut' => $status, 'q' => $q ?? ''],
        ]);
    }

    public function validateReservation(Request $request, Reservation $reservation): RedirectResponse
    {
        $copy = $request->filled('copy_id') ? Copy::findOrFail($request->integer('copy_id')) : null;
        $this->library->validate($reservation, $request->user(), $copy);

        return back()->with('success', __('Réservation validée. Exemplaire mis de côté.'));
    }

    public function reject(Request $request, Reservation $reservation): RedirectResponse
    {
        $data = $request->validate(['reason' => ['nullable', 'string', 'max:255']]);
        $this->library->reject($reservation, $data['reason'] ?? null);

        return back()->with('success', __('Réservation refusée.'));
    }

    public function lend(Request $request, Reservation $reservation): RedirectResponse
    {
        $this->library->lendReservation($reservation, $request->user());

        return back()->with('success', __('Livre remis au lecteur. Prêt enregistré.'));
    }
}
