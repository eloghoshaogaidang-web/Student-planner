<?php

use App\Http\Controllers\AssignmentController;
use App\Http\Controllers\ClassSessionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\StudyPlanController;
use App\Http\Controllers\StudySessionController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');

Route::middleware('auth')->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('study-plan', [StudyPlanController::class, 'edit'])->name('study-plan.edit');
    Route::put('study-plan', [StudyPlanController::class, 'save'])->name('study-plan.save');
    Route::post('study-plan/generate', [StudyPlanController::class, 'generate'])->name('study-plan.generate');
    Route::patch('study-sessions/{studySession}', [StudySessionController::class, 'update'])->name('study-sessions.update');
    Route::delete('study-sessions/{studySession}', [StudySessionController::class, 'destroy'])->name('study-sessions.destroy');
    Route::post('classes', [ClassSessionController::class, 'store'])->name('classes.store');
    Route::put('classes/{classSession}', [ClassSessionController::class, 'update'])->name('classes.update');
    Route::delete('classes/{classSession}', [ClassSessionController::class, 'destroy'])->name('classes.destroy');
    Route::get('assignments', [AssignmentController::class, 'index'])->name('assignments.index');
    Route::post('assignments', [AssignmentController::class, 'store'])->name('assignments.store');
    Route::patch('assignments/{assignment}', [AssignmentController::class, 'update'])->name('assignments.update');
    Route::put('assignments/{assignment}', [AssignmentController::class, 'updateDetails'])->name('assignments.update-details');
    Route::delete('assignments/{assignment}', [AssignmentController::class, 'destroy'])->name('assignments.destroy');
});

require __DIR__.'/settings.php';
