<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AssignmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $this->get(route('assignments.index'))->assertRedirect(route('login'));
        $this->post(route('assignments.store'), ['title' => 'Essay'])->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_view_only_their_own_assignments_and_classes(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $userClass = $user->classSessions()->create([
            'subject' => 'Mathematics',
            'day_of_week' => 1,
            'starts_at' => '09:00',
            'ends_at' => '10:00',
        ]);
        $otherUser->classSessions()->create([
            'subject' => 'Secret Class',
            'day_of_week' => 2,
            'starts_at' => '11:00',
            'ends_at' => '12:00',
        ]);

        $user->assignments()->create([
            'title' => 'My Assignment',
            'class_session_id' => $userClass->id,
            'due_date' => '2026-12-30',
            'notes' => 'Bring calculator.',
        ]);
        $otherUser->assignments()->create([
            'title' => 'Other Assignment',
        ]);

        $this->actingAs($user)
            ->get(route('assignments.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('assignments')
                ->has('assignments', 1)
                ->where('assignments.0.title', 'My Assignment')
                ->where('assignments.0.due_date', '2026-12-30')
                ->where('assignments.0.notes', 'Bring calculator.')
                ->where('assignments.0.class_session.subject', 'Mathematics')
                ->has('classes', 1)
                ->where('classes.0.subject', 'Mathematics')
            );
    }

    public function test_users_can_create_an_assignment_with_optional_fields_empty(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('assignments.store'), [
                'title' => 'Read chapter 3',
                'class_session_id' => '',
                'due_date' => '',
                'notes' => '',
            ])
            ->assertRedirect(route('assignments.index'));

        $this->assertDatabaseHas('assignments', [
            'user_id' => $user->id,
            'title' => 'Read chapter 3',
            'class_session_id' => null,
            'due_date' => null,
            'notes' => null,
        ]);
    }

    public function test_users_can_create_an_assignment_linked_to_their_own_class(): void
    {
        $user = User::factory()->create();
        $class = $user->classSessions()->create([
            'subject' => 'Biology',
            'day_of_week' => 3,
            'starts_at' => '13:30',
            'ends_at' => '14:30',
        ]);

        $this->actingAs($user)
            ->post(route('assignments.store'), [
                'title' => 'Lab report',
                'class_session_id' => $class->id,
                'due_date' => '2027-01-10',
                'notes' => 'Include microscope sketch.',
            ])
            ->assertRedirect(route('assignments.index'));

        $this->assertDatabaseHas('assignments', [
            'user_id' => $user->id,
            'class_session_id' => $class->id,
            'title' => 'Lab report',
            'due_date' => '2027-01-10',
            'notes' => 'Include microscope sketch.',
        ]);
    }

    public function test_users_cannot_link_an_assignment_to_another_users_class(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $otherClass = $otherUser->classSessions()->create([
            'subject' => 'History',
            'day_of_week' => 4,
            'starts_at' => '10:00',
            'ends_at' => '11:00',
        ]);

        $this->actingAs($user)
            ->from(route('assignments.index'))
            ->post(route('assignments.store'), [
                'title' => 'Essay',
                'class_session_id' => $otherClass->id,
            ])
            ->assertRedirect(route('assignments.index'))
            ->assertSessionHasErrors('class_session_id');

        $this->assertDatabaseCount('assignments', 0);
    }

    public function test_assignment_creation_validates_title_and_due_date(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('assignments.index'))
            ->post(route('assignments.store'), [
                'title' => '',
                'due_date' => 'not-a-date',
            ])
            ->assertRedirect(route('assignments.index'))
            ->assertSessionHasErrors(['title', 'due_date']);

        $this->assertDatabaseCount('assignments', 0);
    }
}
