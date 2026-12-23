<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomeTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_get_the_public_home_without_planner_records(): void
    {
        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome')
                ->has('upcomingAssignments', 0)
                ->has('overdueAssignments', 0)
                ->has('upcomingSessions', 0)
            );
    }

    public function test_signed_in_home_shows_only_their_overdue_and_near_term_items(): void
    {
        $this->travelTo(now()->setTime(12, 0));
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $overdue = $user->assignments()->create([
            'title' => 'Overdue essay',
            'due_date' => now()->subDay()->toDateString(),
        ]);
        $upcoming = $user->assignments()->create([
            'title' => 'Due soon',
            'due_date' => now()->addDays(2)->toDateString(),
        ]);
        $user->assignments()->create([
            'title' => 'Already done',
            'due_date' => now()->addDay()->toDateString(),
            'completed_at' => now(),
        ]);
        $otherUser->assignments()->create([
            'title' => 'Another student task',
            'due_date' => now()->addDay()->toDateString(),
        ]);

        $this->actingAs($user)
            ->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome')
                ->has('overdueAssignments', 1)
                ->where('overdueAssignments.0.id', $overdue->id)
                ->has('upcomingAssignments', 1)
                ->where('upcomingAssignments.0.id', $upcoming->id)
            );
    }
}
