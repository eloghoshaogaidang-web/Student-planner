<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $exam_type
 * @property string|null $exam_name
 * @property Carbon $exam_date
 * @property string|null $target_result
 */
#[Fillable(['exam_type', 'exam_name', 'exam_date', 'target_result'])]
class StudyPlan extends Model
{
    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return HasMany<StudyPlanSubject, $this> */
    public function subjects(): HasMany
    {
        return $this->hasMany(StudyPlanSubject::class);
    }

    /** @return HasMany<StudyAvailability, $this> */
    public function availabilities(): HasMany
    {
        return $this->hasMany(StudyAvailability::class);
    }

    /** @return HasMany<StudySession, $this> */
    public function sessions(): HasMany
    {
        return $this->hasMany(StudySession::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'exam_date' => 'date:Y-m-d',
        ];
    }
}
