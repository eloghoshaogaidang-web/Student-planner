<?php

namespace App\Http\Controllers;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $today = CarbonImmutable::today();
        $throughDate = $today->addDays(2);

        /** @var User|null $user */
        $user = $request->user();

        $assignments = $user?->assignments()
            ->whereNull('completed_at')
            ->whereNotNull('due_date')
            ->whereBetween('due_date', [$today->toDateString(), $throughDate->toDateString()])
            ->with('classSession:id,subject')
            ->orderBy('due_date')
            ->orderBy('id')
            ->limit(5)
            ->get(['id', 'class_session_id', 'title', 'due_date']);

        $overdueAssignments = $user?->assignments()
            ->whereNull('completed_at')
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<', $today->toDateString())
            ->with('classSession:id,subject')
            ->orderByDesc('due_date')
            ->orderByDesc('id')
            ->limit(5)
            ->get(['id', 'class_session_id', 'title', 'due_date']);

        $sessions = $user?->studySessions()
            ->whereBetween('session_date', [$today->toDateString(), $throughDate->toDateString()])
            ->with('subject:id,subject')
            ->orderBy('session_date')
            ->orderBy('starts_at')
            ->limit(5)
            ->get(['id', 'session_date', 'starts_at', 'ends_at', 'study_plan_subject_id']);

        return Inertia::render('welcome', [
            'today' => $today->toDateString(),
            'upcomingAssignments' => $assignments ?? [],
            'overdueAssignments' => $overdueAssignments ?? [],
            'upcomingSessions' => $sessions ?? [],
        ]);
    }
}
