<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property int $study_plan_id
 * @property int|null $study_plan_subject_id
 * @property Carbon $session_date
 * @property string $starts_at
 * @property string $ends_at
 * @property string $reason
 */
#[Fillable(['study_plan_subject_id', 'session_date', 'starts_at', 'ends_at', 'reminder_at', 'reason'])]
class StudySession extends Model
{
    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<StudyPlan, $this> */
    public function studyPlan(): BelongsTo
    {
        return $this->belongsTo(StudyPlan::class);
    }

    /** @return BelongsTo<StudyPlanSubject, $this> */
    public function subject(): BelongsTo
    {
        return $this->belongsTo(StudyPlanSubject::class, 'study_plan_subject_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'session_date' => 'date:Y-m-d',
            'reminder_at' => 'datetime:Y-m-d\\TH:i',
        ];
    }
}
