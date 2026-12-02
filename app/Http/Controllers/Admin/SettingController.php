<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/settings', ['settings' => Setting::allValues()]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'max_books' => ['required', 'integer', 'min:1', 'max:20'],
            'loan_days' => ['required', 'integer', 'min:1', 'max:120'],
            'pickup_hours' => ['required', 'integer', 'min:1', 'max:240'],
            'renew_days' => ['required', 'integer', 'min:1', 'max:60'],
        ]);

        foreach ($data as $key => $value) {
            Setting::put($key, $value);
        }

        return back()->with('success', __('Paramètres enregistrés.'));
    }
}
