<?php

namespace App\Http\Middleware;

use App\Enums\ReservationStatus;
use App\Models\Loan;
use App\Models\Reservation;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $locale = app()->getLocale();

        return array_merge(parent::share($request), [
            'name' => config('app.name'),
            'locale' => $locale,
            'dir' => $locale === 'ar' ? 'rtl' : 'ltr',
            'translations' => fn () => $this->translations($locale),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'matricule' => $user->matricule,
                    'role' => $user->role->value,
                    'locale' => $user->locale,
                ] : null,
            ],
            'library' => fn () => $user ? [
                'max_books' => Setting::int('max_books'),
                'active_count' => $user->activeBooksCount(),
                'unread_notifications' => $user->unreadNotifications()->count(),
                'pending_reservations' => $user->isStaff()
                    ? Reservation::where('status', ReservationStatus::Pending->value)->count() : null,
                'overdue_loans' => $user->isStaff() ? Loan::overdue()->count() : null,
            ] : null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ]);
    }

    private function translations(string $locale): array
    {
        $path = lang_path($locale.'.json');

        return is_file($path) ? json_decode(file_get_contents($path), true) ?? [] : [];
    }
}
