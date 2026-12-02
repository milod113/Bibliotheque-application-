<?php

use App\Services\LibraryService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('library:expire-reservations', function (LibraryService $library) {
    $count = $library->expireReservations();
    $this->info("{$count} réservation(s) expirée(s).");
})->purpose('Expire validated reservations not picked up in time');

Schedule::command('library:expire-reservations')->everyFifteenMinutes();
