<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Projects;

use App\Models\Project;
use App\Models\Space;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\ProjectTestService;

class DeleteProjectMutationTest extends TestCase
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

        $this->postJson('/graphql', $this->projectTestService->makeDeleteProjectParameters($project->id))->assertStatus(401);
    }

    public function testDeleteProjectFromPublicSpace()
    {
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        $this->authenticate();
        $response = $this->postJson('/graphql', $this->projectTestService->makeDeleteProjectParameters($project->id));

        $response->assertStatus(200);
        $this->assertNull(Project::query()->find($project->id));
    }

    public function testDeleteProjectFromPrivateSpace()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);
        $project = Project::factory()->create(['space_id' => $space->id]);

        $response = $this->postJson('/graphql', $this->projectTestService->makeDeleteProjectParameters($project->id));
        $this->checkFieldValidationError($response, 'id');
        $this->assertDatabaseHas('projects', ['id' => $project->id]);

        $project->members()->attach($user->id);

        $response = $this->postJson('/graphql', $this->projectTestService->makeDeleteProjectParameters($project->id));
        $response->assertStatus(200);
        $this->assertNull(Project::query()->find($project->id));
    }

    public function testDeleteNonExistentProject()
    {
        $this->authenticate();
        $response = $this->postJson('/graphql', $this->projectTestService->makeDeleteProjectParameters(999));

        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }
}
