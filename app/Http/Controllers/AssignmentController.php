<?php

namespace App\Http\Controllers;

use App\Models\Assignment;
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
            ->orderByRaw('completed_at is not null')
            ->orderByRaw('due_date is null')
            ->orderBy('due_date')
            ->orderByDesc('id')
            ->get(['id', 'class_session_id', 'title', 'due_date', 'reminder_at', 'notes', 'completed_at']);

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

        $user->assignments()->create($this->validatedData($request, $user));

        return to_route('assignments.index');
    }

    public function update(Request $request, Assignment $assignment): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($assignment->user_id !== $user->id) {
            abort(404);
        }

        $data = $request->validate([
            'completed' => ['required', 'boolean'],
        ]);

        $assignment->update([
            'completed_at' => $data['completed'] ? now() : null,
        ]);

        return to_route('assignments.index');
    }

    public function updateDetails(Request $request, Assignment $assignment): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($assignment->user_id !== $user->id) {
            abort(404);
        }

        $assignment->update($this->validatedData($request, $user));

        return to_route('assignments.index');
    }

    public function destroy(Request $request, Assignment $assignment): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($assignment->user_id !== $user->id) {
            abort(404);
        }

        $assignment->delete();

        return to_route('assignments.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedData(Request $request, User $user): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'class_session_id' => [
                'nullable',
                'integer',
                Rule::exists('class_sessions', 'id')->where('user_id', $user->id),
            ],
            'due_date' => ['nullable', 'date_format:Y-m-d'],
            'reminder_at' => ['nullable', 'date_format:Y-m-d\\TH:i'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);
    }
}
