<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Projects;

use App\Models\Project;
use App\Models\Space;
use App\Models\User;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\ProjectTestService;

class RemoveUserFromProjectMutationTest extends TestCase
{
    private ProjectTestService $projectTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->projectTestService = app(ProjectTestService::class);
    }

    public function testMustBeMemberToRemoveUsers()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space]);
        $userToRemove = User::factory()->create();
        $project->members()->attach($userToRemove->id);

        $response = $this->postJson('/graphql', $this->projectTestService->makeRemoveUserFromProjectParameters($project->id, $userToRemove->id));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertDatabaseHas('project_members', ['project_id' => $project->id, 'member_id' => $userToRemove->id]);
    }

    public function testRemoveUserFromProjectMutation()
    {
        $authenticatedUser = $this->authenticate();
        $project = Project::factory()->create();
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();
        $project->members()->attach([$authenticatedUser->id, $user1->id, $user2->id]);

        $removeUserFromProject = function ($user, $expectedMemberIds) use ($project): void {
            $response = $this->postJson('/graphql', $this->projectTestService->makeRemoveUserFromProjectParameters($project->id, $user->id));

            $response->assertStatus(200)
                ->assertJson([
                    'data' => [
                        'removeUserFromProject' => [
                            'id' => (string)$project->id,
                            'members' => array_map(fn ($id) => ['id' => (string)$id], $expectedMemberIds),
                        ],
                    ],
                ]);

            $this->assertDatabaseMissing('project_members', ['project_id' => $project->id, 'member_id' => $user->id]);
        };

        $removeUserFromProject($user1, [$authenticatedUser->id, $user2->id]);
        $removeUserFromProject($user1, [$authenticatedUser->id, $user2->id]);
        $removeUserFromProject($user2, [$authenticatedUser->id]);
    }

    public function testUserCannotRemoveThemselvesFromProject()
    {
        $user = $this->authenticate();
        $project = Project::factory()->create();
        $project->members()->attach($user->id);

        $response = $this->postJson('/graphql', $this->projectTestService->makeRemoveUserFromProjectParameters($project->id, $user->id));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertDatabaseHas('project_members', ['project_id' => $project->id, 'member_id' => $user->id]);
    }

    public function testRemoveUserFromProjectMutationProjectValidation()
    {
        $user = User::factory()->create();

        $this->authenticate();

        $response = $this->postJson('/graphql', $this->projectTestService->makeRemoveUserFromProjectParameters('999', $user->id));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    public function testRemoveUserFromProjectMutationUserValidation()
    {
        $project = Project::factory()->create();

        $this->authenticate();

        $response = $this->postJson('/graphql', $this->projectTestService->makeRemoveUserFromProjectParameters($project->id, '999'));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }
}
