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
        $user = User::factory()->create();
        $assignment = $user->assignments()->create(['title' => 'Essay']);

        $this->get(route('assignments.index'))->assertRedirect(route('login'));
        $this->post(route('assignments.store'), ['title' => 'Essay'])->assertRedirect(route('login'));
        $this->patch(route('assignments.update', $assignment), ['completed' => true])->assertRedirect(route('login'));
        $this->put(route('assignments.update-details', $assignment), ['title' => 'Updated'])->assertRedirect(route('login'));
        $this->delete(route('assignments.destroy', $assignment))->assertRedirect(route('login'));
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

    public function test_completed_assignments_are_sorted_after_incomplete_ones(): void
    {
        $user = User::factory()->create();

        $user->assignments()->create([
            'title' => 'Finished Early',
            'due_date' => '2026-12-25',
            'completed_at' => now(),
        ]);
        $user->assignments()->create([
            'title' => 'Still To Do',
            'due_date' => '2027-01-05',
        ]);

        $this->actingAs($user)
            ->get(route('assignments.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('assignments')
                ->has('assignments', 2)
                ->where('assignments.0.title', 'Still To Do')
                ->where('assignments.0.completed_at', null)
                ->where('assignments.1.title', 'Finished Early')
                ->whereNot('assignments.1.completed_at', null)
            );
    }

    public function test_users_can_mark_their_assignment_complete_and_incomplete(): void
    {
        $user = User::factory()->create();
        $assignment = $user->assignments()->create([
            'title' => 'Physics worksheet',
            'due_date' => '2027-01-08',
            'notes' => 'Page 14',
        ]);

        $this->actingAs($user)
            ->patch(route('assignments.update', $assignment), [
                'completed' => true,
                'title' => 'Should not change',
            ])
            ->assertRedirect(route('assignments.index'));

        $assignment->refresh();
        $this->assertNotNull($assignment->completed_at);
        $this->assertSame('Physics worksheet', $assignment->title);
        $this->assertSame('Page 14', $assignment->notes);

        $this->actingAs($user)
            ->patch(route('assignments.update', $assignment), [
                'completed' => false,
            ])
            ->assertRedirect(route('assignments.index'));

        $assignment->refresh();
        $this->assertNull($assignment->completed_at);
    }

    public function test_completion_update_requires_a_boolean_completed_field(): void
    {
        $user = User::factory()->create();
        $assignment = $user->assignments()->create(['title' => 'Sketchbook']);

        $this->actingAs($user)
            ->from(route('assignments.index'))
            ->patch(route('assignments.update', $assignment), [
                'completed' => 'maybe',
            ])
            ->assertRedirect(route('assignments.index'))
            ->assertSessionHasErrors('completed');

        $this->assertNull($assignment->fresh()->completed_at);
    }

    public function test_users_can_delete_their_own_assignment(): void
    {
        $user = User::factory()->create();
        $assignment = $user->assignments()->create(['title' => 'Old draft']);

        $this->actingAs($user)
            ->delete(route('assignments.destroy', $assignment))
            ->assertRedirect(route('assignments.index'));

        $this->assertDatabaseMissing('assignments', ['id' => $assignment->id]);
    }

    public function test_users_cannot_update_or_delete_another_users_assignment(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $otherAssignment = $otherUser->assignments()->create([
            'title' => 'Private assignment',
        ]);

        $this->actingAs($user)
            ->patch(route('assignments.update', $otherAssignment), [
                'completed' => true,
            ])
            ->assertNotFound();

        $this->actingAs($user)
            ->delete(route('assignments.destroy', $otherAssignment))
            ->assertNotFound();

        $otherAssignment->refresh();
        $this->assertNull($otherAssignment->completed_at);
        $this->assertDatabaseHas('assignments', ['id' => $otherAssignment->id]);
    }

    public function test_users_can_edit_their_own_assignment_without_changing_completion(): void
    {
        $user = User::factory()->create();
        $math = $user->classSessions()->create([
            'subject' => 'Mathematics',
            'day_of_week' => 1,
            'starts_at' => '09:00',
            'ends_at' => '10:00',
        ]);
        $english = $user->classSessions()->create([
            'subject' => 'English',
            'day_of_week' => 2,
            'starts_at' => '11:00',
            'ends_at' => '12:00',
        ]);
        $completedAt = now()->subHour();
        $assignment = $user->assignments()->create([
            'title' => 'Draft essay',
            'class_session_id' => $math->id,
            'due_date' => '2027-01-12',
            'notes' => 'Old notes',
            'completed_at' => $completedAt,
        ]);

        $this->actingAs($user)
            ->put(route('assignments.update-details', $assignment), [
                'title' => 'Final essay',
                'class_session_id' => $english->id,
                'due_date' => '2027-01-20',
                'notes' => 'Submit printed copy.',
            ])
            ->assertRedirect(route('assignments.index'));

        $assignment->refresh();
        $this->assertSame('Final essay', $assignment->title);
        $this->assertSame($english->id, $assignment->class_session_id);
        $this->assertSame('2027-01-20', $assignment->due_date?->format('Y-m-d'));
        $this->assertSame('Submit printed copy.', $assignment->notes);
        $this->assertNotNull($assignment->completed_at);

        $this->actingAs($user)
            ->put(route('assignments.update-details', $assignment), [
                'title' => 'Final essay',
                'class_session_id' => '',
                'due_date' => '',
                'notes' => '',
            ])
            ->assertRedirect(route('assignments.index'));

        $assignment->refresh();
        $this->assertNull($assignment->class_session_id);
        $this->assertNull($assignment->due_date);
        $this->assertNull($assignment->notes);
    }

    public function test_users_cannot_edit_another_users_assignment_or_link_their_class(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $otherClass = $otherUser->classSessions()->create([
            'subject' => 'Chemistry',
            'day_of_week' => 5,
            'starts_at' => '14:00',
            'ends_at' => '15:00',
        ]);
        $userAssignment = $user->assignments()->create(['title' => 'My task']);
        $otherAssignment = $otherUser->assignments()->create(['title' => 'Their task']);

        $this->actingAs($user)
            ->put(route('assignments.update-details', $otherAssignment), [
                'title' => 'Hijacked',
            ])
            ->assertNotFound();

        $this->assertSame('Their task', $otherAssignment->fresh()->title);

        $this->actingAs($user)
            ->from(route('assignments.index'))
            ->put(route('assignments.update-details', $userAssignment), [
                'title' => 'My task',
                'class_session_id' => $otherClass->id,
            ])
            ->assertRedirect(route('assignments.index'))
            ->assertSessionHasErrors('class_session_id');

        $this->assertNull($userAssignment->fresh()->class_session_id);
    }

    public function test_assignment_editing_validates_title_and_due_date(): void
    {
        $user = User::factory()->create();
        $assignment = $user->assignments()->create([
            'title' => 'Original title',
            'due_date' => '2027-01-15',
        ]);

        $this->actingAs($user)
            ->from(route('assignments.index'))
            ->put(route('assignments.update-details', $assignment), [
                'title' => '',
                'due_date' => 'invalid-date',
            ])
            ->assertRedirect(route('assignments.index'))
            ->assertSessionHasErrors(['title', 'due_date']);

        $assignment->refresh();
        $this->assertSame('Original title', $assignment->title);
        $this->assertSame('2027-01-15', $assignment->due_date?->format('Y-m-d'));
    }
}
