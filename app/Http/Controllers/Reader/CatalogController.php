<?php

namespace App\Http\Controllers\Reader;

use App\Enums\ReservationStatus;
use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Category;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'categorie' => ['nullable', 'integer'],
            'langue' => ['nullable', 'in:fr,ar,en'],
            'disponible' => ['nullable', 'boolean'],
        ]);

        $books = Book::query()
            ->with('category')
            ->withAvailability()
            ->search($filters['q'] ?? null)
            ->when($filters['categorie'] ?? null, fn ($q, $id) => $q->where('category_id', $id))
            ->when($filters['langue'] ?? null, fn ($q, $lang) => $q->where('language', $lang))
            ->when($request->boolean('disponible'), fn ($q) => $q->whereHas('copies', fn ($c) => $c->where('status', 'available')))
            ->orderBy('title')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('catalog/index', [
            'books' => $books,
            'categories' => Category::withCount('books')->orderBy('name_fr')->get(),
            'filters' => [
                'q' => $filters['q'] ?? '',
                'categorie' => $filters['categorie'] ?? null,
                'langue' => $filters['langue'] ?? null,
                'disponible' => $request->boolean('disponible'),
            ],
            'myBookIds' => $this->myBookIds($request),
        ]);
    }

    public function show(Request $request, Book $book): Response
    {
        $book->load(['category', 'copies' => fn ($q) => $q->orderBy('barcode')]);
        $book->loadCount([
            'copies as available_copies_count' => fn ($q) => $q->where('status', 'available'),
            'copies as total_copies_count' => fn ($q) => $q->where('status', '!=', 'lost'),
        ]);

        $user = $request->user();

        return Inertia::render('catalog/show', [
            'book' => $book,
            'copies' => $book->copies->map(fn ($c) => ['id' => $c->id, 'barcode' => $c->barcode, 'status' => $c->status->value]),
            'myReservation' => $user->reservations()
                ->where('book_id', $book->id)
                ->whereIn('status', ReservationStatus::active())
                ->first(['id', 'status', 'pickup_deadline', 'created_at']),
            'hasLoan' => $user->loans()->active()->whereHas('copy', fn ($q) => $q->where('book_id', $book->id))->exists(),
            'canBorrow' => [
                'overdue' => $user->hasOverdueLoans(),
                'quota_reached' => $user->activeBooksCount() >= Setting::int('max_books'),
            ],
            'rules' => [
                'loan_days' => Setting::int('loan_days'),
                'pickup_hours' => Setting::int('pickup_hours'),
            ],
            'similar' => Book::with('category')->withAvailability()
                ->where('category_id', $book->category_id)
                ->whereKeyNot($book->id)
                ->limit(4)->get(),
        ]);
    }

    private function myBookIds(Request $request): array
    {
        $user = $request->user();

        return $user->reservations()->whereIn('status', ReservationStatus::active())->pluck('book_id')
            ->merge($user->loans()->active()->with('copy:id,book_id')->get()->pluck('copy.book_id'))
            ->unique()->values()->all();
    }
}
