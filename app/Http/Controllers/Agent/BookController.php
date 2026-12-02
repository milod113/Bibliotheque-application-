<?php

namespace App\Http\Controllers\Agent;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Category;
use App\Models\Copy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BookController extends Controller
{
    public function index(Request $request): Response
    {
        $books = Book::query()
            ->with('category')
            ->withAvailability()
            ->search($request->input('q'))
            ->when($request->input('categorie'), fn ($q, $id) => $q->where('category_id', $id))
            ->orderBy('title')
            ->paginate(15)->withQueryString();

        return Inertia::render('agent/books/index', [
            'books' => $books,
            'categories' => Category::orderBy('name_fr')->get(),
            'filters' => ['q' => $request->input('q', ''), 'categorie' => $request->input('categorie')],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('agent/books/form', [
            'book' => null,
            'copies' => [],
            'categories' => Category::orderBy('name_fr')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $copies = (int) $request->input('copies_count', 1);

        $book = Book::create($data);
        $this->addCopies($book, $copies);

        return redirect()->route('agent.books.edit', $book)->with('success', __('Livre ajouté au catalogue.'));
    }

    public function edit(Book $book): Response
    {
        return Inertia::render('agent/books/form', [
            'book' => $book->load('category'),
            'copies' => $book->copies()->with('activeLoan.user:id,name')->orderBy('barcode')->get(),
            'categories' => Category::orderBy('name_fr')->get(),
        ]);
    }

    public function update(Request $request, Book $book): RedirectResponse
    {
        $data = $this->validated($request, $book);

        if ($request->hasFile('cover') && $book->cover_path) {
            Storage::disk('public')->delete($book->cover_path);
        }
        $book->update($data);

        return back()->with('success', __('Livre mis à jour.'));
    }

    public function destroy(Book $book): RedirectResponse
    {
        if ($book->copies()->whereIn('status', ['loaned', 'reserved'])->exists()) {
            return back()->with('error', __('Impossible de supprimer : un exemplaire est prêté ou réservé.'));
        }

        $book->delete();

        return redirect()->route('agent.books.index')->with('success', __('Livre supprimé.'));
    }

    public function addCopiesAction(Request $request, Book $book): RedirectResponse
    {
        $data = $request->validate(['count' => ['required', 'integer', 'min:1', 'max:50']]);
        $this->addCopies($book, $data['count']);

        return back()->with('success', __('Exemplaire(s) ajouté(s).'));
    }

    public function updateCopy(Request $request, Copy $copy): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['sometimes', Rule::in(['available', 'maintenance', 'lost'])],
            'condition' => ['sometimes', Rule::in(['new', 'good', 'worn', 'damaged'])],
        ]);

        if (isset($data['status']) && in_array($copy->status->value, ['loaned', 'reserved'], true)) {
            return back()->with('error', __('Cet exemplaire est prêté ou réservé : son statut change automatiquement.'));
        }

        $copy->update($data);

        return back()->with('success', __('Exemplaire mis à jour.'));
    }

    public function destroyCopy(Copy $copy): RedirectResponse
    {
        if (in_array($copy->status->value, ['loaned', 'reserved'], true)) {
            return back()->with('error', __('Cet exemplaire est prêté ou réservé : son statut change automatiquement.'));
        }
        $copy->delete();

        return back()->with('success', __('Exemplaire supprimé.'));
    }

    private function validated(Request $request, ?Book $book = null): array
    {
        $data = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'authors' => ['required', 'string', 'max:255'],
            'isbn' => ['nullable', 'string', 'max:20', Rule::unique('books', 'isbn')->ignore($book?->id)],
            'publisher' => ['nullable', 'string', 'max:150'],
            'edition' => ['nullable', 'string', 'max:50'],
            'year' => ['nullable', 'integer', 'min:1900', 'max:'.(date('Y') + 1)],
            'language' => ['required', Rule::in(['fr', 'ar', 'en'])],
            'pages' => ['nullable', 'integer', 'min:1', 'max:20000'],
            'description' => ['nullable', 'string', 'max:5000'],
            'shelf_location' => ['nullable', 'string', 'max:50'],
            'cover' => ['nullable', 'image', 'max:4096'],
            'copies_count' => ['nullable', 'integer', 'min:0', 'max:50'],
        ]);

        if ($request->hasFile('cover')) {
            $data['cover_path'] = $request->file('cover')->store('covers', 'public');
        }

        unset($data['cover'], $data['copies_count']);

        return $data;
    }

    private function addCopies(Book $book, int $count): void
    {
        $next = (int) (Copy::max('id') ?? 0);
        for ($i = 1; $i <= $count; $i++) {
            $book->copies()->create([
                'barcode' => sprintf('CHU-%06d', $next + $i),
                'status' => 'available',
                'condition' => 'new',
                'acquired_at' => today(),
            ]);
        }
    }
}
