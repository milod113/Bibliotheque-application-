<?php

namespace App\Http\Controllers\Agent;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ReaderController extends Controller
{
    public function index(Request $request): Response
    {
        $role = $request->user()->isAdmin() ? $request->input('role', 'reader') : 'reader';
        $q = $request->input('q');

        $users = User::query()
            ->with('service')
            ->where('role', $role)
            ->withCount(['loans as active_loans_count' => fn ($l) => $l->whereNull('returned_at')])
            ->withCount(['loans as overdue_loans_count' => fn ($l) => $l->overdue()])
            ->when($q, fn ($query) => $query->where(fn ($w) => $w->where('name', 'like', "%{$q}%")
                ->orWhere('matricule', 'like', "%{$q}%")->orWhere('email', 'like', "%{$q}%")))
            ->when($request->input('service'), fn ($query, $s) => $query->where('service_id', $s))
            ->orderBy('name')
            ->paginate(15)->withQueryString();

        return Inertia::render('agent/readers/index', [
            'users' => $users,
            'services' => Service::orderBy('name_fr')->get(),
            'filters' => ['q' => $q ?? '', 'role' => $role, 'service' => $request->input('service')],
        ]);
    }

    public function show(User $user): Response
    {
        return Inertia::render('agent/readers/show', [
            'reader' => $user->load('service'),
            'loans' => $user->loans()->with('copy.book')->latest('loaned_at')->limit(30)->get(),
            'reservations' => $user->reservations()->with('book')->latest()->limit(30)->get(),
            'activeCount' => $user->activeBooksCount(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('agent/readers/form', ['reader' => null, 'services' => Service::orderBy('name_fr')->get()]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $user = User::create($data);

        return redirect()->route('agent.readers.show', $user)->with('success', __('Compte créé.'));
    }

    public function edit(User $user): Response
    {
        return Inertia::render('agent/readers/form', ['reader' => $user, 'services' => Service::orderBy('name_fr')->get()]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        abort_if($user->isStaff() && ! $request->user()->isAdmin(), 403);

        $data = $this->validated($request, $user);
        if (empty($data['password'])) {
            unset($data['password']);
        }
        $user->update($data);

        return redirect()->route('agent.readers.show', $user)->with('success', __('Compte mis à jour.'));
    }

    private function validated(Request $request, ?User $user = null): array
    {
        $isAdmin = $request->user()->isAdmin();

        $data = $request->validate([
            'matricule' => ['required', 'string', 'max:30', Rule::unique('users')->ignore($user?->id)],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user?->id)],
            'phone' => ['nullable', 'string', 'max:20'],
            'reader_type' => ['nullable', Rule::in(['doctor', 'resident', 'nurse', 'student', 'staff'])],
            'service_id' => ['nullable', 'exists:services,id'],
            'locale' => ['required', Rule::in(['fr', 'ar'])],
            'is_active' => ['boolean'],
            'role' => [$isAdmin ? 'required' : 'prohibited', Rule::in(array_column(Role::cases(), 'value'))],
            'password' => [$user ? 'nullable' : 'required', 'string', 'min:8'],
        ]);

        if (! $isAdmin) {
            $data['role'] = $user?->role->value ?? Role::Reader->value;
        }

        return $data;
    }
}
