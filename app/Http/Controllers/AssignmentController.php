<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AssignmentController extends Controller
{
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $assignments = $user->assignments()
            ->with('classSession:id,subject,day_of_week,starts_at')
            ->orderByRaw('due_date is null')
            ->orderBy('due_date')
            ->orderByDesc('id')
            ->get(['id', 'class_session_id', 'title', 'due_date', 'notes']);

        $classes = $user->classSessions()
            ->orderBy('day_of_week')
            ->orderBy('starts_at')
            ->get(['id', 'subject', 'day_of_week', 'starts_at']);

        return Inertia::render('assignments', [
            'assignments' => $assignments,
            'classes' => $classes,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'class_session_id' => [
                'nullable',
                'integer',
                Rule::exists('class_sessions', 'id')->where('user_id', $user->id),
            ],
            'due_date' => ['nullable', 'date_format:Y-m-d'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $user->assignments()->create($data);

        return to_route('assignments.index');
    }
}
