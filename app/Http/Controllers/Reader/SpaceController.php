<?php

namespace App\Http\Controllers\Reader;

use App\Enums\ReservationStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SpaceController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $notifications = $user->notifications()->latest()->limit(8)->get()
            ->map(fn ($n) => ['id' => $n->id, 'data' => $n->data, 'read' => $n->read_at !== null, 'created_at' => $n->created_at]);

        return Inertia::render('reader/space', [
            'reservations' => $user->reservations()
                ->whereIn('status', ReservationStatus::active())
                ->with('book.category', 'copy:id,barcode')
                ->latest()->get(),
            'loans' => $user->loans()->active()
                ->with('copy.book.category')
                ->orderBy('due_at')->get(),
            'notifications' => $notifications,
            'stats' => [
                'total_loans' => $user->loans()->count(),
                'returned' => $user->loans()->whereNotNull('returned_at')->count(),
            ],
        ]);
    }

    public function history(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('reader/history', [
            'loans' => $user->loans()->whereNotNull('returned_at')
                ->with('copy.book.category')->latest('returned_at')->paginate(15),
            'reservations' => $user->reservations()
                ->whereIn('status', ['cancelled', 'rejected', 'expired'])
                ->with('book')->latest()->limit(20)->get(),
        ]);
    }

    public function readNotifications(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return back();
    }
}
