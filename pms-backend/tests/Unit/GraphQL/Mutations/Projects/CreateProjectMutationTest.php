<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Projects;

use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\ProjectTestService;

class CreateProjectMutationTest extends TestCase
{
    private ProjectTestService $projectTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->projectTestService = app(ProjectTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $space = Space::factory()->create(['is_private' => false]);

        $data = [
            'space_id' => (string)$space->id,
            'name' => 'Test Project',
            'is_archived' => false,
            'is_private' => false,
        ];

        $this->postJson('/graphql', $this->projectTestService->makeCreateProjectParameters($data))->assertStatus(401);
    }

    public function testCreateProjectInPublicSpace()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);

        $data = [
            'space_id' => (string)$space->id,
            'name' => 'Test Project',
            'is_archived' => false,
            'is_private' => false,
        ];

        $response = $this->postJson('/graphql', $this->projectTestService->makeCreateProjectParameters($data, 'members {id}'));
        $this->checkProjectCreated($response, $data, $user->id);
    }

    public function testCreateProjectInFolder()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $folder = Folder::factory()->create(['space_id' => $space->id]);

        $data = [
            'folder_id' => (string)$folder->id,
            'name' => 'Test Project in Folder',
            'is_archived' => false,
            'is_private' => false,
        ];

        $response = $this->postJson('/graphql', $this->projectTestService->makeCreateProjectParameters($data, 'members {id}'));
        $this->checkProjectCreated($response, $data, $user->id);
    }

    public function testMustHaveAccessToPrivateSpace()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);

        $data = [
            'space_id' => (string)$space->id,
            'name' => 'Private Test Project',
            'is_archived' => false,
            'is_private' => true,
        ];

        $response = $this->postJson('/graphql', $this->projectTestService->makeCreateProjectParameters($data));
        $this->checkFieldValidationError($response, 'input.space_id');
    }

    public function testCreateProjectInPrivateSpace()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);
        $existingProject = Project::factory()->create(['space_id' => $space->id]);
        $existingProject->members()->attach($user->id);

        $data = [
            'space_id' => (string)$space->id,
            'name' => 'Private Test Project',
            'is_archived' => false,
            'is_private' => true,
        ];

        $response = $this->postJson('/graphql', $this->projectTestService->makeCreateProjectParameters($data, 'members {id}'));
        $this->checkProjectCreated($response, $data, $user->id);
    }

    public function testValidationFailsCreateProject()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $folder = Folder::factory()->create(['space_id' => $space->id]);

        $data = [
            'space_id' => (string)$space->id,
            'folder_id' => (string)$folder->id,
            'name' => 'Valid Test Project',
            'is_archived' => false,
            'is_private' => false,
        ];

        $response = $this->postJson('/graphql', $this->projectTestService->makeCreateProjectParameters($data, null));
        $response->assertJsonPath('errors.0.extensions.validation.input', [
            'Только одно из полей folder_id или space_id должно быть заполнено',
        ]);

        $data = [
            'name' => 'Valid Test Project',
            'is_archived' => false,
            'is_private' => false,
        ];

        $response = $this->postJson('/graphql', $this->projectTestService->makeCreateProjectParameters($data, null));
        $response->assertJsonPath('errors.0.extensions.validation.input', [
            'Одно из полей folder_id или space_id должно быть заполнено',
        ]);
    }

    private function checkProjectCreated(TestResponse $response, array $data, int|string $userId): void
    {
        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'createProject' => array_merge($data, [
                        'members' => [['id' => (string)$userId]],
                    ]),
                ],
            ]);

        $projectId = $response->json('data.createProject.id');
        $this->assertDatabaseHas('projects', array_merge(['id' => $projectId], $data));
        $this->assertDatabaseHas('project_members', ['project_id' => $projectId, 'member_id' => $userId]);
    }
}
