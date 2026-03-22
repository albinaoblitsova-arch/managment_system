<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Folders;

use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\FolderTestService;

class DeleteFolderMutationTest extends TestCase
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
        $this->postJson('/graphql', $this->folderTestService->makeDeleteFolderParameters($folder->id))->assertStatus(401);
    }

    public function testDeleteFolderInPublicSpace()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $folder = Folder::factory()->create(['space_id' => $space->id]);

        $response = $this->postJson('/graphql', $this->folderTestService->makeDeleteFolderParameters($folder->id));
        $response->assertStatus(200)->assertJson(['data' => ['deleteFolder' => true]]);
        $this->assertNull(Folder::query()->find($folder->id));
    }

    public function testDeleteFolderInPrivateSpace()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);
        $folder = Folder::factory()->create(['space_id' => $space->id]);

        $response = $this->postJson('/graphql', $this->folderTestService->makeDeleteFolderParameters($folder->id));
        $this->checkFieldValidationError($response, 'id');
        $this->assertDatabaseHas('folders', ['id' => $folder->id]);

        $project = Project::factory()->create(['space_id' => $space->id]);
        $project->members()->attach($user->id);

        $response = $this->postJson('/graphql', $this->folderTestService->makeDeleteFolderParameters($folder->id));
        $response->assertStatus(200)->assertJson(['data' => ['deleteFolder' => true]]);
        $this->assertNull(Folder::query()->find($folder->id));
    }

    public function testCannotDeleteFolderContainingPublicProjects()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $folder = Folder::factory()->create(['space_id' => $space->id]);
        Project::factory()->create(['is_private' => false, 'folder_id' => $folder->id]);

        $response = $this->postJson('/graphql', $this->folderTestService->makeDeleteFolderParameters($folder->id));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertDatabaseHas('folders', ['id' => $folder->id]);
    }

    public function testCannotDeleteFolderContainingPrivateProjects()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $folder = Folder::factory()->create(['space_id' => $space->id]);
        Project::factory()->create(['is_private' => true, 'folder_id' => $folder->id]);

        $response = $this->postJson('/graphql', $this->folderTestService->makeDeleteFolderParameters($folder->id));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertDatabaseHas('folders', ['id' => $folder->id]);
    }

    public function testDeleteFolderValidation()
    {
        $this->authenticate();

        $response = $this->postJson('/graphql', $this->folderTestService->makeDeleteFolderParameters(999));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }
}
