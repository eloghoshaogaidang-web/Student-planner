<?php

namespace Tests\Feature;

use App\Models\StudySession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudySessionTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_student_can_move_and_shorten_their_study_session(): void
    {
        $this->travelTo(now()->setTime(12, 0));
        $user = User::factory()->create();
        [$session, $date] = $this->makeSession($user);

        $this->actingAs($user)
            ->patch(route('study-sessions.update', $session), [
                'session_date' => $date,
                'starts_at' => '16:15',
                'ends_at' => '16:45',
            ])
            ->assertRedirect(route('study-plan.edit'));

        $this->assertDatabaseHas('study_sessions', [
            'id' => $session->id,
            'session_date' => $date,
            'starts_at' => '16:15:00',
            'ends_at' => '16:45:00',
        ]);
    }

    public function test_a_student_cannot_move_a_session_over_a_class(): void
    {
        $this->travelTo(now()->setTime(12, 0));
        $user = User::factory()->create();
        [$session, $date] = $this->makeSession($user);
        $user->classSessions()->create([
            'subject' => 'Mathematics',
            'day_of_week' => now()->addDay()->isoWeekday(),
            'starts_at' => '17:00',
            'ends_at' => '18:00',
        ]);

        $this->actingAs($user)
            ->from(route('study-plan.edit'))
            ->patch(route('study-sessions.update', $session), [
                'session_date' => $date,
                'starts_at' => '16:45',
                'ends_at' => '17:30',
            ])
            ->assertRedirect(route('study-plan.edit'))
            ->assertSessionHasErrors('starts_at');
    }

    public function test_a_student_cannot_edit_or_delete_another_users_session(): void
    {
        $this->travelTo(now()->setTime(12, 0));
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        [$session, $date] = $this->makeSession($owner);

        $this->actingAs($otherUser)
            ->patch(route('study-sessions.update', $session), [
                'session_date' => $date,
                'starts_at' => '16:15',
                'ends_at' => '16:45',
            ])
            ->assertNotFound();

        $this->actingAs($otherUser)
            ->delete(route('study-sessions.destroy', $session))
            ->assertNotFound();

        $this->assertDatabaseHas('study_sessions', ['id' => $session->id]);
    }

    /** @return array{StudySession, string} */
    private function makeSession(User $user): array
    {
        $date = now()->addDay()->toDateString();
        $studyPlan = $user->studyPlan()->create([
            'exam_type' => 'jamb',
            'exam_date' => now()->addMonth()->toDateString(),
        ]);
        $subject = $studyPlan->subjects()->create([
            'subject' => 'Mathematics',
            'difficulty' => 'needs_more_work',
        ]);
        $studyPlan->availabilities()->create([
            'day_of_week' => now()->addDay()->isoWeekday(),
            'starts_at' => '16:00',
            'ends_at' => '18:00',
        ]);
        $session = $user->studySessions()->create([
            'study_plan_id' => $studyPlan->id,
            'study_plan_subject_id' => $subject->id,
            'session_date' => $date,
            'starts_at' => '16:00',
            'ends_at' => '16:45',
            'reason' => 'You marked this subject as needing more work.',
        ]);

        return [$session, $date];
    }
}
