<?php

namespace App\Http\Controllers;

use App\Models\StudyPlanSubject;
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
                    ->select(['id', 'study_plan_id', 'study_plan_subject_id', 'session_date', 'starts_at', 'ends_at', 'reminder_at', 'reason']),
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

            $studyPlan->sessions()
                ->whereDate('session_date', '>=', now()->toDateString())
                ->whereDate('session_date', '>', $data['exam_date'])
                ->delete();

            $existingSubjects = $studyPlan->subjects()->get()->keyBy(
                fn (StudyPlanSubject $subject): string => mb_strtolower(trim($subject->subject)),
            );
            $keptSubjectIds = [];

            foreach ($data['subjects'] as $subjectData) {
                $subjectName = trim($subjectData['name']);
                $key = mb_strtolower($subjectName);
                $subject = $existingSubjects->get($key);

                if ($subject instanceof StudyPlanSubject) {
                    $subject->update([
                        'subject' => $subjectName,
                        'difficulty' => $subjectData['difficulty'],
                    ]);
                    $keptSubjectIds[] = $subject->id;

                    continue;
                }

                $keptSubjectIds[] = $studyPlan->subjects()->create([
                    'subject' => $subjectName,
                    'difficulty' => $subjectData['difficulty'],
                ])->id;
            }

            $removedSubjectIds = $existingSubjects
                ->pluck('id')
                ->reject(fn (int $id): bool => in_array($id, $keptSubjectIds, true));

            if ($removedSubjectIds->isNotEmpty()) {
                $studyPlan->sessions()
                    ->whereIn('study_plan_subject_id', $removedSubjectIds)
                    ->whereDate('session_date', '>=', now()->toDateString())
                    ->delete();
                $studyPlan->subjects()->whereIn('id', $removedSubjectIds)->delete();
            }

            $availabilityDays = [];

            foreach ($data['availability'] as $availabilityData) {
                $availabilityDays[] = $availabilityData['day_of_week'];
                $studyPlan->availabilities()->updateOrCreate(
                    ['day_of_week' => $availabilityData['day_of_week']],
                    [
                        'starts_at' => $availabilityData['starts_at'],
                        'ends_at' => $availabilityData['ends_at'],
                    ],
                );
            }

            $studyPlan->availabilities()->whereNotIn('day_of_week', $availabilityDays)->delete();
        });

        return to_route('study-plan.edit');
    }
}
