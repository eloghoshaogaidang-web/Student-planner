<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $classes = $request->user()
            ->classSessions()
            ->orderBy('day_of_week')
            ->orderBy('starts_at')
            ->get(['id', 'subject', 'day_of_week', 'starts_at', 'ends_at', 'location']);

        return Inertia::render('dashboard', [
            'classes' => $classes,
        ]);
    }
}
