<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\EventRegistrationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Student\CalendarController;
use App\Http\Controllers\Student\RegistrationController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    if (Auth::check()) {
        return redirect()->route('student.calendar');
    }

    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', function () {
        return Auth::user()->role === 'admin'
            ? redirect()->route('admin.dashboard')
            : redirect()->route('student.calendar');
    })->name('dashboard');

    Route::get('/calendar', [CalendarController::class, 'index'])->name('student.calendar');
    Route::post('/events/{event}/register', [RegistrationController::class, 'store'])->name('student.events.register');
    Route::get('/my-registrations', [RegistrationController::class, 'index'])->name('student.registrations.index');
    Route::delete('/registrations/{registration}', [RegistrationController::class, 'destroy'])->name('student.registrations.cancel');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
        Route::resource('events', EventController::class)->except('show');
        Route::get('/events/{event}/registrations', [EventRegistrationController::class, 'index'])
            ->name('events.registrations.index');
        Route::get('/events/{event}/registrations/export', [EventRegistrationController::class, 'export'])
            ->name('events.registrations.export');
    });
});

require __DIR__.'/auth.php';
