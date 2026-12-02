<?php

namespace Tests\Feature;

use App\Enums\CopyStatus;
use App\Enums\ReservationStatus;
use App\Models\Book;
use App\Models\Category;
use App\Models\Copy;
use App\Models\Loan;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LibraryTest extends TestCase
{
    use RefreshDatabase;

    private function book(int $copies = 2): Book
    {
        $category = Category::firstOrCreate(['slug' => 'cardio'], ['name_fr' => 'Cardiologie', 'name_ar' => 'طب القلب']);
        $book = Book::create(['category_id' => $category->id, 'title' => 'Livre '.uniqid(), 'authors' => 'Auteur', 'language' => 'fr']);
        for ($i = 0; $i < $copies; $i++) {
            $book->copies()->create(['barcode' => 'CHU-'.uniqid(), 'status' => 'available']);
        }

        return $book;
    }

    public function test_reader_can_browse_catalogue_and_book_page(): void
    {
        $reader = User::factory()->create();
        $book = $this->book();

        $this->actingAs($reader)->get('/')->assertOk();
        $this->actingAs($reader)->get("/livres/{$book->id}")->assertOk();
        $this->actingAs($reader)->get('/mon-espace')->assertOk();
        $this->actingAs($reader)->get('/mon-espace/historique')->assertOk();
    }

    public function test_reader_can_reserve_an_available_book(): void
    {
        $reader = User::factory()->create();
        $book = $this->book();

        $this->actingAs($reader)->post('/reservations', ['book_id' => $book->id])->assertSessionHas('success');

        $this->assertDatabaseHas('reservations', ['user_id' => $reader->id, 'book_id' => $book->id, 'status' => 'pending']);
    }

    public function test_reader_cannot_exceed_three_books(): void
    {
        $reader = User::factory()->create();

        foreach (range(1, 3) as $i) {
            $this->actingAs($reader)->post('/reservations', ['book_id' => $this->book()->id]);
        }
        $this->actingAs($reader)->post('/reservations', ['book_id' => $this->book()->id])->assertSessionHas('error');

        $this->assertSame(3, $reader->reservations()->count());
    }

    public function test_active_loans_count_toward_the_quota(): void
    {
        $reader = User::factory()->create();
        $agent = User::factory()->agent()->create();

        foreach (range(1, 2) as $i) {
            $copy = $this->book()->copies()->first();
            $this->actingAs($agent)->post('/agent/prets', ['reader' => $reader->matricule, 'barcode' => $copy->barcode])->assertSessionHas('success');
        }
        $this->actingAs($reader)->post('/reservations', ['book_id' => $this->book()->id])->assertSessionHas('success');
        $this->actingAs($reader)->post('/reservations', ['book_id' => $this->book()->id])->assertSessionHas('error');
    }

    public function test_cannot_reserve_when_no_copy_is_available(): void
    {
        $reader = User::factory()->create();
        $book = $this->book(1);
        $book->copies()->update(['status' => 'loaned']);

        $this->actingAs($reader)->post('/reservations', ['book_id' => $book->id])->assertSessionHas('error');
        $this->assertDatabaseCount('reservations', 0);
    }

    public function test_reader_with_overdue_loan_cannot_reserve(): void
    {
        $reader = User::factory()->create();
        $agent = User::factory()->agent()->create();
        $copy = $this->book()->copies()->first();
        $copy->update(['status' => 'loaned']);
        Loan::create(['user_id' => $reader->id, 'copy_id' => $copy->id, 'loaned_by' => $agent->id, 'loaned_at' => now()->subDays(20), 'due_at' => today()->subDays(5)]);

        $this->actingAs($reader)->post('/reservations', ['book_id' => $this->book()->id])->assertSessionHas('error');
    }

    public function test_full_reservation_flow_validate_lend_return(): void
    {
        $reader = User::factory()->create();
        $agent = User::factory()->agent()->create();
        $book = $this->book(1);

        $this->actingAs($reader)->post('/reservations', ['book_id' => $book->id]);
        $reservation = Reservation::firstOrFail();

        $this->actingAs($agent)->patch("/agent/reservations/{$reservation->id}/valider")->assertSessionHas('success');
        $reservation->refresh();
        $this->assertSame(ReservationStatus::Validated, $reservation->status);
        $this->assertSame(CopyStatus::Reserved, $reservation->copy->status);
        $this->assertNotNull($reservation->pickup_deadline);
        $this->assertCount(1, $reader->notifications);

        $this->actingAs($agent)->post("/agent/reservations/{$reservation->id}/remettre")->assertSessionHas('success');
        $loan = Loan::firstOrFail();
        $this->assertSame(today()->addDays(15)->toDateString(), $loan->due_at->toDateString());
        $this->assertSame(CopyStatus::Loaned, $loan->copy->fresh()->status);

        $this->actingAs($agent)->patch("/agent/prets/{$loan->id}/retour", ['condition' => 'good'])->assertSessionHas('success');
        $this->assertNotNull($loan->fresh()->returned_at);
        $this->assertSame(CopyStatus::Available, $loan->copy->fresh()->status);
        $this->assertSame(ReservationStatus::Returned, $reservation->fresh()->status);
    }

    public function test_validated_reservation_expires_after_48_hours(): void
    {
        $reader = User::factory()->create();
        $agent = User::factory()->agent()->create();
        $book = $this->book(1);

        $this->actingAs($reader)->post('/reservations', ['book_id' => $book->id]);
        $reservation = Reservation::firstOrFail();
        $this->actingAs($agent)->patch("/agent/reservations/{$reservation->id}/valider");

        $this->travel(49)->hours();
        $this->artisan('library:expire-reservations')->assertSuccessful();

        $this->assertSame(ReservationStatus::Expired, $reservation->fresh()->status);
        $this->assertSame(CopyStatus::Available, Copy::first()->status);
    }

    public function test_reader_can_cancel_own_reservation_only(): void
    {
        $reader = User::factory()->create();
        $other = User::factory()->create();
        $this->actingAs($reader)->post('/reservations', ['book_id' => $this->book()->id]);
        $reservation = Reservation::firstOrFail();

        $this->actingAs($other)->delete("/reservations/{$reservation->id}")->assertForbidden();
        $this->actingAs($reader)->delete("/reservations/{$reservation->id}")->assertSessionHas('success');
        $this->assertSame(ReservationStatus::Cancelled, $reservation->fresh()->status);
    }

    public function test_loan_can_be_renewed_once(): void
    {
        $reader = User::factory()->create();
        $agent = User::factory()->agent()->create();
        $copy = $this->book()->copies()->first();
        $this->actingAs($agent)->post('/agent/prets', ['reader' => $reader->email, 'barcode' => $copy->barcode]);
        $loan = Loan::firstOrFail();

        $this->actingAs($agent)->patch("/agent/prets/{$loan->id}/prolonger")->assertSessionHas('success');
        $this->assertSame(today()->addDays(22)->toDateString(), $loan->fresh()->due_at->toDateString());
        $this->actingAs($agent)->patch("/agent/prets/{$loan->id}/prolonger")->assertSessionHas('error');
    }

    public function test_readers_cannot_open_agent_pages(): void
    {
        $reader = User::factory()->create();

        $this->actingAs($reader)->get('/agent')->assertForbidden();
        $this->actingAs($reader)->get('/admin/parametres')->assertForbidden();
    }

    public function test_agent_pages_render(): void
    {
        $this->seed();
        $agent = User::where('role', 'agent')->first();
        $admin = User::where('role', 'admin')->first();
        $reader = User::where('role', 'reader')->first();
        $book = Book::first();

        foreach (['/agent', '/agent/reservations', '/agent/reservations?statut=validated', '/agent/prets', '/agent/prets?filtre=retard',
            '/agent/livres', '/agent/livres/create', "/agent/livres/{$book->id}/edit", '/agent/lecteurs', '/agent/lecteurs/create',
            "/agent/lecteurs/{$reader->id}", "/agent/lecteurs/{$reader->id}/edit"] as $url) {
            $this->actingAs($agent)->get($url)->assertOk();
        }
        $this->actingAs($agent)->get('/admin/categories')->assertForbidden();

        foreach (['/admin/categories', '/admin/services', '/admin/parametres'] as $url) {
            $this->actingAs($admin)->get($url)->assertOk();
        }
    }

    public function test_reader_logs_in_with_matricule_and_switches_to_arabic(): void
    {
        $reader = User::factory()->create(['matricule' => 'LEC999']);

        $this->post('/login', ['login' => 'LEC999', 'password' => 'password'])->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($reader);

        $this->post('/locale', ['locale' => 'ar']);
        $this->assertSame('ar', $reader->fresh()->locale);
        $this->get('/')->assertSee('dir="rtl"', false);
    }

    public function test_agent_can_add_a_book_with_copies(): void
    {
        $agent = User::factory()->agent()->create();
        $category = Category::create(['name_fr' => 'Anatomie', 'name_ar' => 'التشريح', 'slug' => 'anatomie']);

        $this->actingAs($agent)->post('/agent/livres', [
            'category_id' => $category->id, 'title' => 'Atlas', 'authors' => 'Netter', 'language' => 'fr', 'copies_count' => 3,
        ])->assertRedirect();

        $this->assertSame(3, Book::where('title', 'Atlas')->first()->copies()->count());
    }
}
