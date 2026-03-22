<?php

declare(strict_types=1);

use App\Http\Controllers\Admin\GoogleAuthController;
use App\Http\Controllers\CalendarController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
})->name('login');

Route::prefix('admin/auth')->group(function () {
    Route::get('/redirect', [GoogleAuthController::class, 'redirect'])->name('admin.auth.redirect');
    Route::get('/callback', [GoogleAuthController::class, 'callback'])->name('admin.auth.callback');
});

Route::get('/calendar.ics', [CalendarController::class, 'getCalendar']);
