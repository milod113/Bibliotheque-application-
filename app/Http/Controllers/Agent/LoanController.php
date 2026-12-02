<?php

namespace App\Http\Controllers\Agent;

use App\Exceptions\LibraryException;
use App\Http\Controllers\Controller;
use App\Models\Copy;
use App\Models\Loan;
use App\Models\User;
use App\Services\LibraryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LoanController extends Controller
{
    public function __construct(private LibraryService $library) {}

    public function index(Request $request): Response
    {
        $filter = $request->input('filtre', 'en-cours');
        $q = $request->input('q');

        $loans = Loan::query()
            ->with(['user.service', 'copy.book.category'])
            ->when($filter === 'en-cours', fn ($query) => $query->active()->orderBy('due_at'))
            ->when($filter === 'retard', fn ($query) => $query->overdue()->orderBy('due_at'))
            ->when($filter === 'rendus', fn ($query) => $query->whereNotNull('returned_at')->latest('returned_at'))
            ->when($q, fn ($query) => $query->where(function ($w) use ($q) {
                $w->whereHas('user', fn ($u) => $u->where('name', 'like', "%{$q}%")->orWhere('matricule', 'like', "%{$q}%"))
                    ->orWhereHas('copy', fn ($c) => $c->where('barcode', 'like', "%{$q}%")
                        ->orWhereHas('book', fn ($b) => $b->where('title', 'like', "%{$q}%")));
            }))
            ->paginate(15)->withQueryString();

        return Inertia::render('agent/loans', [
            'loans' => $loans,
            'filters' => ['filtre' => $filter, 'q' => $q ?? ''],
            'counts' => [
                'en-cours' => Loan::active()->count(),
                'retard' => Loan::overdue()->count(),
            ],
        ]);
    }

    /** Direct loan at the counter: reader by matricule/email + copy by barcode. */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'reader' => ['required', 'string'],
            'barcode' => ['required', 'string'],
        ]);

        $reader = User::readers()
            ->where(fn ($q) => $q->where('matricule', $data['reader'])->orWhere('email', $data['reader']))
            ->first();
        if (! $reader) {
            throw new LibraryException('Aucun lecteur trouvé avec ce matricule ou cet email.');
        }

        $copy = Copy::where('barcode', $data['barcode'])->first();
        if (! $copy) {
            throw new LibraryException('Aucun exemplaire trouvé avec ce code-barres.');
        }

        $this->library->lendDirect($reader, $copy, $request->user());

        return back()->with('success', __('Livre remis au lecteur. Prêt enregistré.'));
    }

    /** Return by scanning a barcode. */
    public function returnByBarcode(Request $request): RedirectResponse
    {
        $data = $request->validate(['barcode' => ['required', 'string'], 'condition' => ['nullable', 'in:new,good,worn,damaged']]);

        $loan = Loan::active()->whereHas('copy', fn ($q) => $q->where('barcode', $data['barcode']))->first();
        if (! $loan) {
            throw new LibraryException('Aucun prêt en cours pour ce code-barres.');
        }

        $this->library->returnLoan($loan, $request->user(), $data['condition'] ?? null);

        return back()->with('success', __('Retour enregistré.'));
    }

    public function return(Request $request, Loan $loan): RedirectResponse
    {
        $data = $request->validate(['condition' => ['nullable', 'in:new,good,worn,damaged']]);
        $this->library->returnLoan($loan, $request->user(), $data['condition'] ?? null);

        return back()->with('success', __('Retour enregistré.'));
    }

    public function renew(Loan $loan): RedirectResponse
    {
        $this->library->renew($loan);

        return back()->with('success', __('Prêt prolongé.'));
    }
}
