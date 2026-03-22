<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use App\Models\User;
use Tests\TestCase;

class SpacesQueryTest extends TestCase
{
    public function testMustBeAuthenticated()
    {
        $this->postJson('/graphql', $this->makeQueryParameters(3))->assertStatus(401);
    }

    public function testProjectsNameFilterReturnsMatchingProjects()
    {
        $this->authenticate();

        $space = Space::factory()->create(['is_private' => false]);
        $folder = Folder::factory()->create(['space_id' => $space->id]);

        $projectData = ['is_private' => false, 'is_archived' => false];

        $matchingProject = Project::factory()->create($projectData + [
            'space_id' => $space->id,
            'folder_id' => $folder->id,
            'name' => 'Alpha Project',
        ]);
        $anotherMatchingProject = Project::factory()->create($projectData + [
            'space_id' => $space->id,
            'folder_id' => null,
            'name' => 'Beta Project',
        ]);
        Project::factory()->create($projectData + [
            'space_id' => $space->id,
            'folder_id' => null,
            'name' => 'Gamma Task',
        ]);

        $response = $this->postJson('/graphql', [
            'query' => '
                query($count: Int!, $nameFilter: String) {
                    spaces(first: $count) {
                        data {
                            id
                            projects(nameFilter: $nameFilter) {
                                id
                                name
                            }
                        }
                        paginatorInfo { total currentPage }
                    }
                }
            ',
            'variables' => [
                'count' => 10,
                'nameFilter' => 'project',
            ],
        ]);

        $response->assertStatus(200);

        $spaces = collect($response->json('data.spaces.data'));
        $targetSpace = $spaces->firstWhere('id', (string)$space->id);

        $this->assertNotNull($targetSpace);
        $projectIds = array_column($targetSpace['projects'], 'id');
        $this->assertCount(2, $projectIds);
        $this->assertContains((string)$matchingProject->id, $projectIds);
        $this->assertContains((string)$anotherMatchingProject->id, $projectIds);
    }

    public function testProjectsNameFilterCombinesWithWithoutFolder()
    {
        $this->authenticate();

        $space = Space::factory()->create(['is_private' => false]);
        $folder = Folder::factory()->create(['space_id' => $space->id]);

        $projectData = ['is_private' => false, 'is_archived' => false];

        Project::factory()->create($projectData + [
            'space_id' => $space->id,
            'folder_id' => $folder->id,
            'name' => 'Alpha Project',
        ]);
        $matchingProject = Project::factory()->create($projectData + [
            'space_id' => $space->id,
            'folder_id' => null,
            'name' => 'Beta Project',
        ]);
        Project::factory()->create($projectData + [
            'space_id' => $space->id,
            'folder_id' => null,
            'name' => 'Gamma Task',
        ]);

        $response = $this->postJson('/graphql', [
            'query' => '
                query($count: Int!, $nameFilter: String, $withoutFolder: Boolean) {
                    spaces(first: $count) {
                        data {
                            id
                            projects(nameFilter: $nameFilter, withoutFolder: $withoutFolder) {
                                id
                                name
                            }
                        }
                        paginatorInfo { total currentPage }
                    }
                }
            ',
            'variables' => [
                'count' => 10,
                'nameFilter' => 'project',
                'withoutFolder' => true,
            ],
        ]);

        $response->assertStatus(200);

        $spaces = collect($response->json('data.spaces.data'));
        $targetSpace = $spaces->firstWhere('id', (string)$space->id);

        $this->assertNotNull($targetSpace);
        $projectIds = array_column($targetSpace['projects'], 'id');
        $this->assertCount(1, $projectIds);
        $this->assertContains((string)$matchingProject->id, $projectIds);
    }

    public function testProjectsWithoutNameFilterReturnsAll()
    {
        $this->authenticate();

        $space = Space::factory()->create(['is_private' => false]);

        Project::factory()->create(['space_id' => $space->id, 'folder_id' => null, 'name' => 'Alpha', 'is_private' => false, 'is_archived' => false]);
        Project::factory()->create(['space_id' => $space->id, 'folder_id' => null, 'name' => 'Beta', 'is_private' => false, 'is_archived' => false]);

        $response = $this->postJson('/graphql', [
            'query' => '
                query($count: Int!) {
                    spaces(first: $count) {
                        data {
                            id
                            projects {
                                id
                            }
                        }
                        paginatorInfo { total currentPage }
                    }
                }
            ',
            'variables' => ['count' => 10],
        ]);

        $response->assertStatus(200);

        $spaces = collect($response->json('data.spaces.data'));
        $targetSpace = $spaces->firstWhere('id', (string)$space->id);

        $this->assertNotNull($targetSpace);
        $this->assertCount(2, $targetSpace['projects']);
    }

    public function testProjectsNameFilterEscapesLikeWildcards()
    {
        $this->authenticate();

        $space = Space::factory()->create(['is_private' => false]);
        $projectData = ['space_id' => $space->id, 'folder_id' => null, 'is_private' => false, 'is_archived' => false];

        Project::factory()->create($projectData + ['name' => 'Alpha']);
        Project::factory()->create($projectData + ['name' => 'Beta']);
        $matchingProject = Project::factory()->create($projectData + ['name' => '100% Complete']);

        $response = $this->postJson('/graphql', [
            'query' => '
                query($count: Int!, $nameFilter: String) {
                    spaces(first: $count) {
                        data {
                            id
                            projects(nameFilter: $nameFilter) {
                                id
                                name
                            }
                        }
                        paginatorInfo { total currentPage }
                    }
                }
            ',
            'variables' => [
                'count' => 10,
                'nameFilter' => '% C',
            ],
        ]);

        $response->assertStatus(200);

        $spaces = collect($response->json('data.spaces.data'));
        $targetSpace = $spaces->firstWhere('id', (string)$space->id);

        $this->assertNotNull($targetSpace);
        $projectIds = array_column($targetSpace['projects'], 'id');
        $this->assertCount(1, $projectIds);
        $this->assertContains((string)$matchingProject->id, $projectIds);
    }

    public function testSpacesQuery()
    {
        $user = $this->authenticate();

        $grantProjectAccess = function (User $user, Project $project): void {
            $project->members()->attach($user->id);
        };

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $privateSpace = Space::factory()->create(['is_private' => true]);
        $privateProject = Project::factory()->create(['space_id' => $privateSpace->id]);

        Space::query()
            ->withoutGlobalScope('spaceAccessible')
            ->whereNotIn('id', [$publicSpace->id, $privateSpace->id])
            ->update(['is_private' => true]);

        $this->checkSpacesQuery(2, 1, [$publicSpace->id], true);
        $this->checkSpacesQuery(2, 1, [$publicSpace->id]);
        $grantProjectAccess($user, $privateProject);
        $this->checkSpacesQuery(2, 2, [$publicSpace->id, $privateSpace->id]);
        $this->checkSpacesQuery(1, 2, null);
    }

    private function checkSpacesQuery(int $requestedPageCount, int $expectedTotalCount, ?array $expectedSpaceIds, bool $includeRelations = false): void
    {
        $parameters = $this->makeQueryParameters($requestedPageCount, $includeRelations);
        $response = $this->postJson('/graphql', $parameters);

        $baseStructure = [
            'id',
            'name',
            'is_private',
            'is_archived',
        ];

        if ($includeRelations) {
            $baseStructure = array_merge(
                $baseStructure,
                [
                    'folders' => [
                        '*' => [
                            'id',
                            'projects' => [
                                '*' => ['id'],
                            ],
                        ],
                    ],
                ]
            );
        }

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'spaces' => [
                        'data' => [
                            '*' => $baseStructure,
                        ],
                        'paginatorInfo' => [
                            'total',
                            'currentPage',
                        ],
                    ],
                ],
            ]);

        $this->assertEquals(1, $response->json('data.spaces.paginatorInfo.currentPage'));
        $this->assertEquals($expectedTotalCount, $response->json('data.spaces.paginatorInfo.total'));

        if ($expectedSpaceIds !== null) {
            $this->assertEqualsCanonicalizing(
                array_map(fn ($id) => (string)$id, $expectedSpaceIds),
                array_column($response->json('data.spaces.data'), 'id'),
            );
        }
    }

    private function makeQueryParameters(int $requestedPageCount, bool $includeRelations = false): array
    {
        $query = '
            query($count: Int!) {
                spaces(first: $count) {
                    data {
                        id
                        name
                        is_private
                        is_archived';

        if ($includeRelations) {
            $query .= '
                        folders {
                            id
                            projects {
                                id
                            }
                        }';
        }

        $query .= '
                    }
                        paginatorInfo {
                            total
                            currentPage
                        }
                    }
                }
           ';

        return [
            'query' => $query,
            'variables' => [
                'count' => $requestedPageCount,
            ],
        ];
    }
}
