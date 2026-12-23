<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudyPlanTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_open_or_save_a_study_plan(): void
    {
        $this->get(route('study-plan.edit'))->assertRedirect(route('login'));
        $this->put(route('study-plan.save'), [])->assertRedirect(route('login'));
        $this->post(route('study-plan.generate'))->assertRedirect(route('login'));
    }

    public function test_a_user_sees_only_their_own_study_plan_setup(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $otherUser->studyPlan()->create([
            'exam_type' => 'jamb',
            'exam_date' => now()->addMonths(2)->toDateString(),
        ]);

        $this->actingAs($user)
            ->get(route('study-plan.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('study-plan')
                ->where('studyPlan', null)
            );
    }

    public function test_a_user_can_save_and_update_their_study_plan_setup(): void
    {
        $user = User::factory()->create();
        $data = [
            'exam_type' => 'jamb',
            'exam_name' => '',
            'exam_date' => now()->addMonths(3)->toDateString(),
            'target_result' => '250/400',
            'subjects' => [
                ['name' => 'Mathematics', 'difficulty' => 'needs_more_work'],
                ['name' => 'English', 'difficulty' => 'confident'],
            ],
            'availability' => [
                ['day_of_week' => 1, 'starts_at' => '16:00', 'ends_at' => '17:00'],
                ['day_of_week' => 6, 'starts_at' => '10:00', 'ends_at' => '12:00'],
            ],
        ];

        $this->actingAs($user)
            ->put(route('study-plan.save'), $data)
            ->assertRedirect(route('study-plan.edit'));

        $studyPlan = $user->studyPlan()->firstOrFail();
        $this->assertSame('jamb', $studyPlan->exam_type);
        $this->assertSame('250/400', $studyPlan->target_result);
        $this->assertDatabaseHas('study_plan_subjects', [
            'study_plan_id' => $studyPlan->id,
            'subject' => 'Mathematics',
            'difficulty' => 'needs_more_work',
        ]);
        $this->assertDatabaseHas('study_availabilities', [
            'study_plan_id' => $studyPlan->id,
            'day_of_week' => 6,
            'starts_at' => '10:00:00',
            'ends_at' => '12:00:00',
        ]);

        $data['exam_type'] = 'other';
        $data['exam_name'] = 'School Entrance Exam';
        $data['target_result'] = '';
        $data['subjects'] = [
            ['name' => 'Science', 'difficulty' => 'okay'],
        ];
        $data['availability'] = [
            ['day_of_week' => 3, 'starts_at' => '15:30', 'ends_at' => '16:30'],
        ];

        $this->actingAs($user)
            ->put(route('study-plan.save'), $data)
            ->assertRedirect(route('study-plan.edit'));

        $this->assertSame(1, $user->studyPlan()->count());
        $this->assertSame('School Entrance Exam', $user->studyPlan()->firstOrFail()->exam_name);
        $this->assertDatabaseCount('study_plan_subjects', 1);
        $this->assertDatabaseHas('study_plan_subjects', [
            'study_plan_id' => $studyPlan->id,
            'subject' => 'Science',
            'difficulty' => 'okay',
        ]);
        $this->assertDatabaseCount('study_availabilities', 1);
        $this->assertDatabaseHas('study_availabilities', [
            'study_plan_id' => $studyPlan->id,
            'day_of_week' => 3,
        ]);
    }

    public function test_saving_plan_preferences_keeps_sessions_for_subjects_that_remain_selected(): void
    {
        $this->travelTo(now()->startOfDay()->addHours(12));
        $user = User::factory()->create();
        $studyPlan = $user->studyPlan()->create([
            'exam_type' => 'jamb',
            'exam_date' => now()->addMonth()->toDateString(),
        ]);
        $subject = $studyPlan->subjects()->create([
            'subject' => 'Mathematics',
            'difficulty' => 'confident',
        ]);
        $studyPlan->availabilities()->create([
            'day_of_week' => now()->isoWeekday(),
            'starts_at' => '16:00',
            'ends_at' => '18:00',
        ]);
        $session = $user->studySessions()->create([
            'study_plan_id' => $studyPlan->id,
            'study_plan_subject_id' => $subject->id,
            'session_date' => now()->toDateString(),
            'starts_at' => '16:00',
            'ends_at' => '16:45',
            'reason' => 'You marked this subject as confident.',
        ]);

        $this->actingAs($user)
            ->put(route('study-plan.save'), [
                'exam_type' => 'jamb',
                'exam_name' => '',
                'exam_date' => now()->addMonth()->toDateString(),
                'target_result' => '',
                'subjects' => [
                    ['name' => 'Mathematics', 'difficulty' => 'needs_more_work'],
                ],
                'availability' => [
                    ['day_of_week' => now()->isoWeekday(), 'starts_at' => '16:00', 'ends_at' => '18:00'],
                ],
            ])
            ->assertRedirect(route('study-plan.edit'));

        $this->assertDatabaseHas('study_sessions', ['id' => $session->id]);
        $this->assertDatabaseHas('study_plan_subjects', [
            'id' => $subject->id,
            'difficulty' => 'needs_more_work',
        ]);
    }

    public function test_study_plan_setup_validates_exam_subjects_and_available_times(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('study-plan.edit'))
            ->put(route('study-plan.save'), [
                'exam_type' => 'other',
                'exam_name' => '',
                'exam_date' => now()->subDay()->toDateString(),
                'subjects' => [
                    ['name' => '', 'difficulty' => 'unknown'],
                ],
                'availability' => [
                    ['day_of_week' => 2, 'starts_at' => '17:00', 'ends_at' => '16:00'],
                ],
            ])
            ->assertRedirect(route('study-plan.edit'))
            ->assertSessionHasErrors([
                'exam_name',
                'exam_date',
                'subjects.0.name',
                'subjects.0.difficulty',
                'availability.0.ends_at',
            ]);

        $this->assertDatabaseCount('study_plans', 0);
    }

    public function test_a_user_can_generate_a_study_session_in_an_open_gap_around_classes(): void
    {
        $this->travelTo(now()->startOfDay()->addHours(12));
        $user = User::factory()->create();
        $today = now()->toDateString();
        $dayOfWeek = now()->isoWeekday();
        $studyPlan = $user->studyPlan()->create([
            'exam_type' => 'jamb',
            'exam_date' => now()->addMonth()->toDateString(),
        ]);
        $math = $studyPlan->subjects()->create([
            'subject' => 'Mathematics',
            'difficulty' => 'needs_more_work',
        ]);
        $studyPlan->subjects()->create([
            'subject' => 'English',
            'difficulty' => 'confident',
        ]);
        $studyPlan->availabilities()->create([
            'day_of_week' => $dayOfWeek,
            'starts_at' => '16:00',
            'ends_at' => '18:00',
        ]);
        $user->classSessions()->create([
            'subject' => 'Mathematics',
            'day_of_week' => $dayOfWeek,
            'starts_at' => '16:30',
            'ends_at' => '17:00',
        ]);

        $this->actingAs($user)
            ->post(route('study-plan.generate'))
            ->assertRedirect(route('study-plan.edit'));

        $this->assertDatabaseHas('study_sessions', [
            'user_id' => $user->id,
            'study_plan_id' => $studyPlan->id,
            'study_plan_subject_id' => $math->id,
            'session_date' => $today,
            'starts_at' => '16:00:00',
            'ends_at' => '16:30:00',
        ]);
    }

    public function test_nearby_assignment_deadlines_can_change_the_suggested_subject(): void
    {
        $this->travelTo(now()->startOfDay()->addHours(12));
        $user = User::factory()->create();
        $dayOfWeek = now()->isoWeekday();
        $studyPlan = $user->studyPlan()->create([
            'exam_type' => 'jamb',
            'exam_date' => now()->addMonth()->toDateString(),
        ]);
        $studyPlan->subjects()->create([
            'subject' => 'Mathematics',
            'difficulty' => 'needs_more_work',
        ]);
        $english = $studyPlan->subjects()->create([
            'subject' => 'English',
            'difficulty' => 'confident',
        ]);
        $studyPlan->availabilities()->create([
            'day_of_week' => $dayOfWeek,
            'starts_at' => '16:00',
            'ends_at' => '17:00',
        ]);
        $englishClass = $user->classSessions()->create([
            'subject' => 'English',
            'day_of_week' => $dayOfWeek,
            'starts_at' => '09:00',
            'ends_at' => '10:00',
        ]);
        $user->assignments()->create([
            'title' => 'English essay',
            'class_session_id' => $englishClass->id,
            'due_date' => now()->toDateString(),
        ]);

        $this->actingAs($user)
            ->post(route('study-plan.generate'))
            ->assertRedirect(route('study-plan.edit'));

        $this->assertDatabaseHas('study_sessions', [
            'study_plan_id' => $studyPlan->id,
            'study_plan_subject_id' => $english->id,
            'reason' => 'An assignment for this subject is due soon.',
        ]);
    }

    public function test_generation_does_not_schedule_during_a_class(): void
    {
        $this->travelTo(now()->startOfDay()->addHours(12));
        $user = User::factory()->create();
        $dayOfWeek = now()->isoWeekday();
        $studyPlan = $user->studyPlan()->create([
            'exam_type' => 'jamb',
            'exam_date' => now()->addMonth()->toDateString(),
        ]);
        $studyPlan->subjects()->create([
            'subject' => 'Biology',
            'difficulty' => 'okay',
        ]);
        $studyPlan->availabilities()->create([
            'day_of_week' => $dayOfWeek,
            'starts_at' => '16:00',
            'ends_at' => '17:00',
        ]);
        $user->classSessions()->create([
            'subject' => 'Biology',
            'day_of_week' => $dayOfWeek,
            'starts_at' => '16:00',
            'ends_at' => '17:00',
        ]);

        $this->actingAs($user)
            ->post(route('study-plan.generate'))
            ->assertRedirect(route('study-plan.edit'));

        $this->assertDatabaseCount('study_sessions', 0);
    }
}
