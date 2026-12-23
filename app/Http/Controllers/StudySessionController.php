<?php

namespace App\Http\Controllers;

use App\Models\StudySession;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class StudySessionController extends Controller
{
    public function update(Request $request, StudySession $studySession): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($studySession->user_id !== $user->id) {
            abort(404);
        }

        $today = CarbonImmutable::today();
        $lastDay = $today->addDays(6);
        $data = $request->validate([
            'session_date' => [
                'required',
                'date_format:Y-m-d',
                'after_or_equal:'.$today->toDateString(),
                'before_or_equal:'.$lastDay->toDateString(),
            ],
            'starts_at' => ['required', 'date_format:H:i'],
            'ends_at' => ['required', 'date_format:H:i', 'after:starts_at'],
            'reminder_at' => ['nullable', 'date_format:Y-m-d\\TH:i'],
        ]);

        $date = CarbonImmutable::parse($data['session_date']);

        if ($date->greaterThan($studySession->studyPlan->exam_date)) {
            throw ValidationException::withMessages([
                'session_date' => 'Choose a date on or before your exam date.',
            ]);
        }

        if (($data['reminder_at'] ?? null) !== null
            && CarbonImmutable::parse($data['reminder_at'])->greaterThanOrEqualTo(CarbonImmutable::parse($data['session_date'].' '.$data['starts_at']))) {
            throw ValidationException::withMessages([
                'reminder_at' => 'Choose a reminder time before the study session starts.',
            ]);
        }

        if ($this->minutes($data['ends_at']) - $this->minutes($data['starts_at']) < 15) {
            throw ValidationException::withMessages([
                'ends_at' => 'Keep a study session at least 15 minutes long.',
            ]);
        }

        $availability = $studySession->studyPlan->availabilities()
            ->where('day_of_week', $date->dayOfWeekIso)
            ->first();

        if ($availability === null
            || $data['starts_at'] < substr($availability->starts_at, 0, 5)
            || $data['ends_at'] > substr($availability->ends_at, 0, 5)) {
            throw ValidationException::withMessages([
                'starts_at' => 'Keep the session inside your saved free time for that day.',
            ]);
        }

        $classClash = $user->classSessions()
            ->where('day_of_week', $date->dayOfWeekIso)
            ->where('starts_at', '<', $data['ends_at'])
            ->where('ends_at', '>', $data['starts_at'])
            ->exists();

        $studyClash = $user->studySessions()
            ->where('id', '<>', $studySession->id)
            ->whereDate('session_date', $data['session_date'])
            ->where('starts_at', '<', $data['ends_at'])
            ->where('ends_at', '>', $data['starts_at'])
            ->exists();

        if ($classClash || $studyClash) {
            throw ValidationException::withMessages([
                'starts_at' => 'That time overlaps another class or study session.',
            ]);
        }

        $studySession->update($data);

        return to_route('study-plan.edit');
    }

    public function destroy(Request $request, StudySession $studySession): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($studySession->user_id !== $user->id) {
            abort(404);
        }

        $studySession->delete();

        return to_route('study-plan.edit');
    }

    private function minutes(string $time): int
    {
        [$hour, $minute] = array_map('intval', explode(':', $time));

        return ($hour * 60) + $minute;
    }
}
