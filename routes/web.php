<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\Agent;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\Reader;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('locale', [LocaleController::class, 'update'])->name('locale.update');

Route::middleware(['auth'])->group(function () {
    // After login: agents land on their dashboard, readers on the catalogue.
    Route::get('dashboard', fn (Request $request) => $request->user()->isStaff()
        ? redirect()->route('agent.dashboard')
        : redirect()->route('catalog.index'))->name('dashboard');

    // Lecteur
    Route::get('/', [Reader\CatalogController::class, 'index'])->name('catalog.index');
    Route::get('livres/{book}', [Reader\CatalogController::class, 'show'])->name('catalog.show');
    Route::post('reservations', [Reader\ReservationController::class, 'store'])->name('reservations.store');
    Route::delete('reservations/{reservation}', [Reader\ReservationController::class, 'destroy'])->name('reservations.destroy');
    Route::get('mon-espace', [Reader\SpaceController::class, 'index'])->name('space.index');
    Route::get('mon-espace/historique', [Reader\SpaceController::class, 'history'])->name('space.history');
    Route::post('notifications/lues', [Reader\SpaceController::class, 'readNotifications'])->name('notifications.read');

    // Agent de bibliothèque (et admin)
    Route::middleware('role:agent,admin')->prefix('agent')->name('agent.')->group(function () {
        Route::get('/', Agent\DashboardController::class)->name('dashboard');

        Route::get('reservations', [Agent\ReservationController::class, 'index'])->name('reservations.index');
        Route::patch('reservations/{reservation}/valider', [Agent\ReservationController::class, 'validateReservation'])->name('reservations.validate');
        Route::patch('reservations/{reservation}/refuser', [Agent\ReservationController::class, 'reject'])->name('reservations.reject');
        Route::post('reservations/{reservation}/remettre', [Agent\ReservationController::class, 'lend'])->name('reservations.lend');

        Route::get('prets', [Agent\LoanController::class, 'index'])->name('loans.index');
        Route::post('prets', [Agent\LoanController::class, 'store'])->name('loans.store');
        Route::post('prets/retour', [Agent\LoanController::class, 'returnByBarcode'])->name('loans.return-barcode');
        Route::patch('prets/{loan}/retour', [Agent\LoanController::class, 'return'])->name('loans.return');
        Route::patch('prets/{loan}/prolonger', [Agent\LoanController::class, 'renew'])->name('loans.renew');

        Route::resource('livres', Agent\BookController::class)->except('show')
            ->parameters(['livres' => 'book'])->names('books');
        Route::post('livres/{book}/exemplaires', [Agent\BookController::class, 'addCopiesAction'])->name('books.copies.store');
        Route::patch('exemplaires/{copy}', [Agent\BookController::class, 'updateCopy'])->name('copies.update');
        Route::delete('exemplaires/{copy}', [Agent\BookController::class, 'destroyCopy'])->name('copies.destroy');

        Route::resource('lecteurs', Agent\ReaderController::class)->except('destroy')
            ->parameters(['lecteurs' => 'user'])->names('readers');
    });

    // Administration
    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::resource('categories', Admin\CategoryController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('services', Admin\ServiceController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::get('parametres', [Admin\SettingController::class, 'edit'])->name('settings.edit');
        Route::put('parametres', [Admin\SettingController::class, 'update'])->name('settings.update');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
