<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Projects;

use App\Models\Project;
use App\Models\Space;
use App\Models\User;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\ProjectTestService;

class AddUserToProjectMutationTest extends TestCase
{
    private ProjectTestService $projectTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->projectTestService = app(ProjectTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $project = Project::factory()->create();
        $user = User::factory()->create();

        $this->postJson('/graphql', $this->projectTestService->makeAddUserToProjectParameters($project->id, $user->id))->assertStatus(401);
    }

    public function testMustBeMemberToAddUsers()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
        $user = User::factory()->create();

        $response = $this->postJson('/graphql', $this->projectTestService->makeAddUserToProjectParameters($project->id, $user->id));

        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertDatabaseMissing('project_members', ['project_id' => $project->id, 'member_id' => $user->id]);
    }

    public function testAddUserToProjectMutation()
    {
        $project = Project::factory()->create();
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();

        $authenticatedUser = $this->authenticate();
        $project->members()->attach($authenticatedUser->id);

        $testAddUserToProject = function (User $user, array $expectedMemberIds) use ($project): void {
            $response = $this->postJson('/graphql', $this->projectTestService->makeAddUserToProjectParameters($project->id, $user->id));

            $this->checkMembersInResponse($response, $project->id, $expectedMemberIds);
            $this->assertDatabaseHas('project_members', ['project_id' => $project->id, 'member_id' => $user->id]);
            $this->assertTrue($project->fresh()->members->contains($user));
        };

        $testAddUserToProject($user1, [$authenticatedUser->id, $user1->id]);
        $testAddUserToProject($user2, [$authenticatedUser->id, $user1->id, $user2->id]);
        $testAddUserToProject($user1, [$authenticatedUser->id, $user1->id, $user2->id]);
    }

    public function testAddUserToProjectMutationProjectValidation()
    {
        $user = User::factory()->create();

        $this->authenticate();

        $response = $this->postJson('/graphql', $this->projectTestService->makeAddUserToProjectParameters('999', $user->id));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    public function testAddUserToProjectMutationUserValidation()
    {
        $project = Project::factory()->create();

        $this->authenticate();

        $response = $this->postJson('/graphql', $this->projectTestService->makeAddUserToProjectParameters($project->id, '999'));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    private function checkMembersInResponse(TestResponse $response, $projectId, array $expectedMemberIds): void
    {
        $response->assertStatus(200);

        $responseData = $response->json('data.addUserToProject');
        $this->assertEquals((string)$projectId, $responseData['id']);

        $actualMemberIds = array_column($responseData['members'], 'id');
        $this->assertEqualsCanonicalizing($expectedMemberIds, $actualMemberIds);
    }
}
