<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/services', [
            'services' => Service::withCount('users')->orderBy('name_fr')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Service::create($this->validated($request));

        return back()->with('success', __('Service ajouté.'));
    }

    public function update(Request $request, Service $service): RedirectResponse
    {
        $service->update($this->validated($request));

        return back()->with('success', __('Service mis à jour.'));
    }

    public function destroy(Service $service): RedirectResponse
    {
        $service->delete();

        return back()->with('success', __('Service supprimé.'));
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name_fr' => ['required', 'string', 'max:150'],
            'name_ar' => ['required', 'string', 'max:150'],
        ]);
    }
}
