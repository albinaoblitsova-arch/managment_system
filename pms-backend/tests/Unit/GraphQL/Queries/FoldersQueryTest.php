<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\FolderTestService;

class FoldersQueryTest extends TestCase
{
    private FolderTestService $folderTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->folderTestService = app(FolderTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $this->postJson('/graphql', $this->folderTestService->makeFoldersQueryParameters(10))->assertStatus(401);
    }

    public function testFoldersQuery()
    {
        $user = $this->authenticate();

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $privateSpace = Space::factory()->create(['is_private' => true]);
        $project = Project::factory()->create(['space_id' => $privateSpace->id]);

        Space::query()->whereNotIn('id', [$publicSpace->id, $privateSpace->id])->update(['is_private' => true]);

        $publicFolder = Folder::factory()->create(['space_id' => $publicSpace->id, 'is_archived' => false]);
        $archivedPublicFolder = Folder::factory()->create(['space_id' => $publicSpace->id, 'is_archived' => true]);
        $privateFolder = Folder::factory()->create(['space_id' => $privateSpace->id, 'is_archived' => false]);

        $this->checkFoldersQuery(requestedPageCount: 3, expectedTotalCount: 2, expectedFolderIds: [$publicFolder->id, $archivedPublicFolder->id]);

        $project->members()->attach($user->id);

        $this->checkFoldersQuery(requestedPageCount: 3, expectedTotalCount: 3, expectedFolderIds: [$publicFolder->id, $privateFolder->id, $archivedPublicFolder->id]);
        $this->checkFoldersQuery(requestedPageCount: 1, expectedTotalCount: 3, expectedFolderIds: null);
    }

    private function checkFoldersQuery(int $requestedPageCount, int $expectedTotalCount, ?array $expectedFolderIds): void
    {
        $response = $this->postJson('/graphql', $this->folderTestService->makeFoldersQueryParameters($requestedPageCount));

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'folders' => [
                        'data' => [
                            '*' => [
                                'id',
                                'name',
                                'is_archived',
                                'space' => [
                                    'id',
                                    'name',
                                    'is_private',
                                ],
                            ],
                        ],
                        'paginatorInfo' => [
                            'total',
                            'currentPage',
                        ],
                    ],
                ],
            ]);

        $this->assertEquals(1, $response->json('data.folders.paginatorInfo.currentPage'));
        $this->assertEquals($expectedTotalCount, $response->json('data.folders.paginatorInfo.total'));

        if ($expectedFolderIds !== null) {
            $this->assertEqualsCanonicalizing(
                array_map(fn ($id) => (string)$id, $expectedFolderIds),
                array_column($response->json('data.folders.data'), 'id')
            );
        }
    }
}
