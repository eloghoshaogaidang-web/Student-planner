<?php

namespace App\Services;

use App\Models\StudyPlan;
use App\Models\StudyPlanSubject;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class StudyScheduleGenerator
{
    public function generate(User $user, StudyPlan $studyPlan): int
    {
        $subjects = $studyPlan->subjects()->get();
        $availability = $studyPlan->availabilities()->get()->keyBy('day_of_week');
        $classes = $user->classSessions()->get(['day_of_week', 'starts_at', 'ends_at']);
        $assignments = $user->assignments()
            ->whereNull('completed_at')
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<=', CarbonImmutable::today()->addDays(7)->toDateString())
            ->with('classSession:id,subject')
            ->get(['id', 'class_session_id', 'due_date']);

        $now = CarbonImmutable::now();
        $today = $now->startOfDay();
        $lastDay = $today->addDays(6);
        $usageCounts = [];
        $newSessions = [];

        foreach ($subjects as $subject) {
            $usageCounts[$subject->id] = 0;
        }

        for ($offset = 0; $offset < 7; $offset++) {
            $date = $today->addDays($offset);

            if ($date->greaterThan($studyPlan->exam_date)) {

                continue;
            }

            $dayAvailability = $availability->get($date->dayOfWeekIso);

            if ($dayAvailability === null) {

                continue;
            }

            $startMinute = $this->minutes($dayAvailability->starts_at);
            $endMinute = $this->minutes($dayAvailability->ends_at);

            if ($date->isSameDay($now)) {
                $startMinute = max($startMinute, ($now->hour * 60) + $now->minute);
            }

            if ($startMinute >= $endMinute) {

                continue;
            }

            $freeIntervals = [[$startMinute, $endMinute]];

            foreach ($classes->where('day_of_week', $date->dayOfWeekIso) as $class) {
                $freeIntervals = $this->subtractInterval(
                    $freeIntervals,
                    $this->minutes($class->starts_at),
                    $this->minutes($class->ends_at),
                );
            }

            $freeInterval = collect($freeIntervals)
                ->first(fn (array $interval): bool => $interval[1] - $interval[0] >= 30);

            if ($freeInterval === null || $subjects->isEmpty()) {

                continue;
            }

            $subjectScores = $subjects->map(function (StudyPlanSubject $subject) use ($assignments, $date, $usageCounts): array {
                $difficultyScore = match ($subject->difficulty) {
                    'needs_more_work' => 30,
                    'okay' => 20,
                    default => 10,
                };
                $assignmentBoost = $assignments
                    ->filter(function ($assignment) use ($subject, $date): bool {
                        if ($assignment->classSession === null
                            || mb_strtolower(trim($assignment->classSession->subject)) !== mb_strtolower(trim($subject->subject))) {
                            return false;
                        }

                        $daysUntilDue = $date->diffInDays(CarbonImmutable::parse($assignment->due_date), false);

                        return $daysUntilDue >= 0 && $daysUntilDue <= 7;
                    })
                    ->map(function ($assignment) use ($date): int {
                        $daysUntilDue = $date->diffInDays(CarbonImmutable::parse($assignment->due_date), false);

                        return (8 - (int) $daysUntilDue) * 5;
                    })
                    ->max() ?? 0;

                return [
                    'subject' => $subject,
                    'score' => $difficultyScore + $assignmentBoost,
                    'uses' => $usageCounts[$subject->id] ?? 0,
                    'assignment_boost' => $assignmentBoost,
                ];
            })->sort(function (array $left, array $right): int {
                return ($right['score'] <=> $left['score']) ?: ($left['uses'] <=> $right['uses']);
            })->values();

            $choice = $subjectScores->first();

            if ($choice === null) {

                continue;
            }

            /** @var StudyPlanSubject $chosenSubject */
            $chosenSubject = $choice['subject'];
            $usageCounts[$chosenSubject->id]++;
            $duration = min(45, $freeInterval[1] - $freeInterval[0]);
            $sessionStart = $freeInterval[0];
            $sessionEnd = $sessionStart + $duration;
            $reason = $choice['assignment_boost'] > 0
                ? 'An assignment for this subject is due soon.'
                : match ($chosenSubject->difficulty) {
                    'needs_more_work' => 'You marked this subject as needing more work.',
                    'okay' => 'You marked this subject as okay, so it gets regular practice.',
                    default => 'You marked this subject as one you feel confident about.',
                };

            $newSessions[] = [
                'user_id' => $user->id,
                'study_plan_id' => $studyPlan->id,
                'study_plan_subject_id' => $chosenSubject->id,
                'session_date' => $date->toDateString(),
                'starts_at' => $this->time($sessionStart),
                'ends_at' => $this->time($sessionEnd),
                'reason' => $reason,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        DB::transaction(function () use ($studyPlan, $today, $lastDay, $newSessions): void {
            $studyPlan->sessions()
                ->whereBetween('session_date', [$today->toDateString(), $lastDay->toDateString()])
                ->delete();

            if ($newSessions !== []) {
                $studyPlan->sessions()->insert($newSessions);
            }
        });

        return count($newSessions);
    }

    /**
     * @param  array<int, array{0: int, 1: int}>  $intervals
     * @return array<int, array{0: int, 1: int}>
     */
    private function subtractInterval(array $intervals, int $blockedStart, int $blockedEnd): array
    {
        $remaining = [];

        foreach ($intervals as [$start, $end]) {
            if ($blockedEnd <= $start || $blockedStart >= $end) {
                $remaining[] = [$start, $end];

                continue;
            }

            if ($blockedStart > $start) {
                $remaining[] = [$start, min($blockedStart, $end)];
            }

            if ($blockedEnd < $end) {
                $remaining[] = [max($blockedEnd, $start), $end];
            }
        }

        return $remaining;
    }

    private function minutes(string $time): int
    {
        return ((int) substr($time, 0, 2) * 60) + (int) substr($time, 3, 2);
    }

    private function time(int $minutes): string
    {
        return Carbon::createFromTime(intdiv($minutes, 60), $minutes % 60)->format('H:i:s');
    }
}
