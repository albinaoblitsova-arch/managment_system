<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Projects;

use App\Models\Project;
use App\Models\Space;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\ProjectTestService;

class UpdateProjectMutationTest extends TestCase
{
    private ProjectTestService $projectTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->projectTestService = app(ProjectTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $privateProject = Project::factory()->create();

        $data = ['name' => 'Updated Project Name'];

        $this->postJson('/graphql', $this->projectTestService->makeUpdateProjectParameters($privateProject->id, $data))->assertStatus(401);
    }

    public function testUpdatePublicProjectInPublicSpace()
    {
        $this->authenticate();

        $space = Space::factory()->create(['is_private' => false]);
        $privateProject = Project::factory()->create(['space_id' => $space->id, 'is_private' => false]);

        $data = ['name' => 'Updated Public Project Name', 'description' => 'Updated Public Project Description'];

        $response = $this->postJson('/graphql', $this->projectTestService->makeUpdateProjectParameters($privateProject->id, $data));
        $response->assertStatus(200)->assertJson(['data' => ['updateProject' => array_merge(['id' => (string)$privateProject->id], $data)]]);
        $this->assertDatabaseHas('projects', array_merge(['id' => $privateProject->id], $data));
    }

    public function testUpdatePrivateProjectInPublicSpace()
    {
        $user = $this->authenticate();

        $space = Space::factory()->create(['is_private' => false]);
        $privateProject = Project::factory()->create(['space_id' => $space->id, 'is_private' => true]);

        $data = ['name' => 'Updated Private Project Name'];

        $response = $this->postJson('/graphql', $this->projectTestService->makeUpdateProjectParameters($privateProject->id, $data));
        $this->checkFieldValidationError($response, 'id');
        $this->assertDatabaseMissing('projects', array_merge(['id' => $privateProject->id], $data));

        $privateProject->members()->attach($user->id);

        $response = $this->postJson('/graphql', $this->projectTestService->makeUpdateProjectParameters($privateProject->id, $data));
        $response->assertStatus(200)->assertJson(['data' => ['updateProject' => array_merge(['id' => (string)$privateProject->id], $data)]]);
        $this->assertDatabaseHas('projects', array_merge(['id' => $privateProject->id], $data));
    }

    public function testUpdateAnyProjectInPrivateSpace()
    {
        $user = $this->authenticate();

        $space = Space::factory()->create(['is_private' => true]);
        $privateProject = Project::factory()->create(['space_id' => $space->id, 'is_private' => true]);
        $publicProject = Project::factory()->create(['space_id' => $space->id, 'is_private' => false]);

        $data = ['name' => 'Updated Project Name'];

        $response = $this->postJson('/graphql', $this->projectTestService->makeUpdateProjectParameters($privateProject->id, $data));
        $this->checkFieldValidationError($response, 'id');
        $this->assertDatabaseMissing('projects', array_merge(['id' => $privateProject->id], $data));

        $response = $this->postJson('/graphql', $this->projectTestService->makeUpdateProjectParameters($publicProject->id, $data));
        $this->checkFieldValidationError($response, 'id');
        $this->assertDatabaseMissing('projects', array_merge(['id' => $publicProject->id], $data));

        $privateProject->members()->attach($user->id);
        $response = $this->postJson('/graphql', $this->projectTestService->makeUpdateProjectParameters($privateProject->id, $data));
        $response->assertStatus(200)->assertJson(['data' => ['updateProject' => array_merge(['id' => (string)$privateProject->id], $data)]]);
        $this->assertDatabaseHas('projects', array_merge(['id' => $privateProject->id], $data));

        $publicProject->members()->attach($user->id);
        $response = $this->postJson('/graphql', $this->projectTestService->makeUpdateProjectParameters($publicProject->id, $data));
        $response->assertStatus(200)->assertJson(['data' => ['updateProject' => array_merge(['id' => (string)$publicProject->id], $data)]]);
        $this->assertDatabaseHas('projects', array_merge(['id' => $publicProject->id], $data));
    }

    public function testUpdateNonExistentProject()
    {
        $this->authenticate();
        $response = $this->postJson('/graphql', $this->projectTestService->makeUpdateProjectParameters(999, ['name' => 'New name']));

        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }
}
