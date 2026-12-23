<?php

use App\Http\Controllers\AssignmentController;
use App\Http\Controllers\ClassSessionController;
use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware('auth')->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::post('classes', [ClassSessionController::class, 'store'])->name('classes.store');
    Route::put('classes/{classSession}', [ClassSessionController::class, 'update'])->name('classes.update');
    Route::delete('classes/{classSession}', [ClassSessionController::class, 'destroy'])->name('classes.destroy');
    Route::get('assignments', [AssignmentController::class, 'index'])->name('assignments.index');
    Route::post('assignments', [AssignmentController::class, 'store'])->name('assignments.store');
});

require __DIR__.'/settings.php';
