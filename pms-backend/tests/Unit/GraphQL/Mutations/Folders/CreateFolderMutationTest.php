<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Folders;

use App\Models\Project;
use App\Models\Space;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\FolderTestService;

class CreateFolderMutationTest extends TestCase
{
    private FolderTestService $folderTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->folderTestService = app(FolderTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $space = Space::factory()->create(['is_private' => false]);

        $this->postJson('/graphql', $this->folderTestService->makeCreateFolderParameters($space->id, 'Test Folder'))->assertStatus(401);
    }

    public function testCreateFolderInPublicSpace()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);

        $response = $this->postJson('/graphql', $this->folderTestService->makeCreateFolderParameters($space->id, 'Test Folder', isArchived: true));
        $this->checkFolderCreated($response, $space->id, 'Test Folder', isArchived: true);
    }

    public function testCreateFolderInPrivateSpace()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);

        $response = $this->postJson('/graphql', $this->folderTestService->makeCreateFolderParameters($space->id, 'Private Test Folder'));
        $this->checkFieldValidationError($response, 'input.space_id');

        $project = Project::factory()->create(['space_id' => $space->id]);
        $project->members()->attach($user->id);

        $response = $this->postJson('/graphql', $this->folderTestService->makeCreateFolderParameters($space->id, 'Private Test Folder'));
        $this->checkFolderCreated($response, $space->id, 'Private Test Folder');
    }

    public function testCreateFolderValidation()
    {
        $this->authenticate();

        $response = $this->postJson('/graphql', $this->folderTestService->makeCreateFolderParameters(999, 'Test Folder'));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    private function checkFolderCreated(TestResponse $response, int|string $spaceId, string $name, bool $isArchived = false): void
    {
        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'createFolder' => [
                        'id' => $response->json('data.createFolder.id'),
                        'space_id' => (string)$spaceId,
                        'name' => $name,
                        'is_archived' => $isArchived,
                    ],
                ],
            ]);

        $this->assertDatabaseHas('folders', [
            'id' => $response->json('data.createFolder.id'),
            'space_id' => $spaceId,
            'name' => $name,
            'is_archived' => $isArchived,
        ]);
    }
}
