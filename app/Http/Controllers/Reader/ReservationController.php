<?php

namespace App\Http\Controllers\Reader;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Reservation;
use App\Services\LibraryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    public function __construct(private LibraryService $library) {}

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'book_id' => ['required', 'exists:books,id'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $this->library->reserve($request->user(), Book::findOrFail($data['book_id']), $data['note'] ?? null);

        return back()->with('success', __("Réservation envoyée. L'agent de bibliothèque va la valider."));
    }

    public function destroy(Request $request, Reservation $reservation): RedirectResponse
    {
        abort_unless($reservation->user_id === $request->user()->id, 403);

        $this->library->cancel($reservation);

        return back()->with('success', __('Réservation annulée.'));
    }
}
