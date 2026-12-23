<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\StudyScheduleGenerator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StudyPlanController extends Controller
{
    public function edit(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $today = now()->toDateString();
        $lastDay = now()->addDays(6)->toDateString();

        $studyPlan = $user->studyPlan()
            ->with([
                'subjects:id,study_plan_id,subject,difficulty',
                'availabilities:id,study_plan_id,day_of_week,starts_at,ends_at',
                'sessions' => fn ($query) => $query
                    ->whereBetween('session_date', [$today, $lastDay])
                    ->orderBy('session_date')
                    ->orderBy('starts_at')
                    ->select(['id', 'study_plan_id', 'study_plan_subject_id', 'session_date', 'starts_at', 'ends_at', 'reason']),
                'sessions.subject:id,subject',
            ])
            ->first();

        return Inertia::render('study-plan', [
            'studyPlan' => $studyPlan,
            'sessions' => $studyPlan?->sessions->values(),
        ]);
    }

    public function generate(Request $request, StudyScheduleGenerator $generator): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $studyPlan = $user->studyPlan()->first();

        if ($studyPlan === null) {
            return to_route('study-plan.edit');
        }

        $generator->generate($user, $studyPlan);

        return to_route('study-plan.edit');
    }

    public function save(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $data = $request->validate([
            'exam_type' => ['required', 'string', Rule::in(['waec', 'neco', 'jamb', 'other'])],
            'exam_name' => ['nullable', 'required_if:exam_type,other', 'string', 'max:100'],
            'exam_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'target_result' => ['nullable', 'string', 'max:80'],
            'subjects' => ['required', 'array', 'min:1', 'max:20'],
            'subjects.*.name' => ['required', 'string', 'max:100', 'distinct:ignore_case'],
            'subjects.*.difficulty' => ['required', 'string', Rule::in(['needs_more_work', 'okay', 'confident'])],
            'availability' => ['required', 'array', 'min:1', 'max:7'],
            'availability.*.day_of_week' => ['required', 'integer', 'between:1,7', 'distinct'],
            'availability.*.starts_at' => ['required', 'date_format:H:i'],
            'availability.*.ends_at' => ['required', 'date_format:H:i', 'after:availability.*.starts_at'],
        ]);

        DB::transaction(function () use ($user, $data): void {
            $studyPlan = $user->studyPlan()->updateOrCreate([], [
                'exam_type' => $data['exam_type'],
                'exam_name' => $data['exam_type'] === 'other' ? ($data['exam_name'] ?? null) : null,
                'exam_date' => $data['exam_date'],
                'target_result' => ($data['target_result'] ?? '') ?: null,
            ]);

            $user->studySessions()
                ->whereBetween('session_date', [now()->toDateString(), now()->addDays(6)->toDateString()])
                ->delete();

            $studyPlan->subjects()->delete();
            $studyPlan->subjects()->createMany(array_map(
                fn (array $subject): array => [
                    'subject' => trim($subject['name']),
                    'difficulty' => $subject['difficulty'],
                ],
                $data['subjects'],
            ));

            $studyPlan->availabilities()->delete();
            $studyPlan->availabilities()->createMany($data['availability']);
        });

        return to_route('study-plan.edit');
    }
}
