<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Folders;

use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\FolderTestService;

class UpdateFolderMutationTest extends TestCase
{
    private FolderTestService $folderTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->folderTestService = app(FolderTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $folder = Folder::factory()->create();

        $this->postJson('/graphql', $this->folderTestService->makeUpdateFolderParameters($folder->id, 'Updated Folder Name'))->assertStatus(401);
    }

    public function testUpdateFolderInPublicSpace()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $folder = Folder::factory()->create(['space_id' => $space->id, 'is_archived' => false]);

        $response = $this->postJson('/graphql', $this->folderTestService->makeUpdateFolderParameters($folder->id, 'Updated Folder Name', isArchived: true));
        $this->checkFolderUpdated($response, $folder->id, 'Updated Folder Name', isArchived: true);
    }

    public function testUpdateFolderInPrivateSpace()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);
        $folder = Folder::factory()->create(['space_id' => $space->id, 'is_archived' => true]);

        $response = $this->postJson('/graphql', $this->folderTestService->makeUpdateFolderParameters($folder->id, 'Updated Private Folder', isArchived: false));
        $this->checkFieldValidationError($response, 'id');

        $project = Project::factory()->create(['space_id' => $space->id]);
        $project->members()->attach($user->id);

        $response = $this->postJson('/graphql', $this->folderTestService->makeUpdateFolderParameters($folder->id, 'Updated Private Folder', isArchived: false));
        $this->checkFolderUpdated($response, $folder->id, 'Updated Private Folder', isArchived: false);
    }

    public function testUpdateFolderValidation()
    {
        $this->authenticate();

        $response = $this->postJson('/graphql', $this->folderTestService->makeUpdateFolderParameters(999, 'Updated Test Folder'));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    private function checkFolderUpdated(TestResponse $response, int $folderId, ?string $name, ?bool $isArchived): void
    {
        $response->assertStatus(200);

        $responseData = $response->json('data.updateFolder');
        if ($name !== null) {
            $this->assertEquals($name, $responseData['name']);
        }
        if ($isArchived !== null) {
            $this->assertEquals($isArchived, $responseData['is_archived']);
        }
        $this->assertEquals((string)$folderId, $responseData['id']);

        $expectedData = ['id' => $folderId];
        if ($name !== null) {
            $expectedData['name'] = $name;
        }
        if ($isArchived !== null) {
            $expectedData['is_archived'] = $isArchived;
        }
        $this->assertDatabaseHas('folders', $expectedData);
    }
}
