<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\User;
use Tests\TestCase;

class ProjectsQueryTest extends TestCase
{
    public function testMustBeAuthenticated()
    {
        $this->postJson('/graphql', $this->makeQueryParameters(10))->assertStatus(401);
    }

    public function testProjectsQuery()
    {
        $user = $this->authenticate();

        $grantProjectAccess = function (User $user, Project $project): void {
            $project->members()->attach($user->id);
        };

        Project::query()->withoutGlobalScope('projectAccessible')->update(['is_private' => true]);

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $privateSpace = Space::factory()->create(['is_private' => true]);

        $publicSpaceFolder = Folder::factory()->create(['space_id' => $publicSpace->id]);
        $privateSpaceFolder = Folder::factory()->create(['space_id' => $privateSpace->id]);

        $publicProjectInPublicSpace = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false, 'folder_id' => $publicSpaceFolder->id]);
        $privateProjectInPublicSpace = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => true, 'folder_id' => $publicSpaceFolder->id]);
        $publicProjectInPrivateSpace = Project::factory()->create(['space_id' => $privateSpace->id, 'is_private' => false, 'folder_id' => $privateSpaceFolder->id]);
        $privateProjectInPrivateSpace = Project::factory()->create(['space_id' => $privateSpace->id, 'is_private' => true, 'folder_id' => $privateSpaceFolder->id]);

        Task::factory()->create(['project_id' => $publicProjectInPublicSpace->id]);
        $publicProjectInPublicSpace->members()->attach($user->id);

        $this->checkProjectsQuery(4, 1, [$publicProjectInPublicSpace->id]);

        $this->checkProjectsQuery(4, 1, [$publicProjectInPublicSpace->id], true);

        $grantProjectAccess($user, $privateProjectInPublicSpace);
        $this->checkProjectsQuery(4, 2, [$publicProjectInPublicSpace->id, $privateProjectInPublicSpace->id]);

        $grantProjectAccess($user, $publicProjectInPrivateSpace);
        $this->checkProjectsQuery(4, 3, [$publicProjectInPublicSpace->id, $privateProjectInPublicSpace->id, $publicProjectInPrivateSpace->id]);

        $grantProjectAccess($user, $privateProjectInPrivateSpace);
        $this->checkProjectsQuery(4, 4, [$publicProjectInPublicSpace->id, $privateProjectInPublicSpace->id, $publicProjectInPrivateSpace->id, $privateProjectInPrivateSpace->id]);

        $this->checkProjectsQuery(2, 4, null);
    }

    private function makeQueryParameters(int $requestedPageCount, bool $includeRelations = false): array
    {
        $query = '
            query($count: Int!) {
                projects(first: $count) {
                    data {
                        id
                        name
                        is_archived
                        is_private';

        if ($includeRelations) {
            $query .= '
                        tasks {
                            id
                            name
                        }
                        members {
                            id
                        }
                        folder {
                            id
                            projects {
                                id
                            }
                            space {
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

    private function checkProjectsQuery(int $requestedPageCount, int $expectedTotalCount, ?array $expectedProjectIds, bool $checkRelations = false): void
    {
        $parameters = $this->makeQueryParameters($requestedPageCount, $checkRelations);
        $response = $this->postJson('/graphql', $parameters);
        $baseStructure = [
            'id',
            'name',
            'is_archived',
            'is_private',
        ];

        if ($checkRelations) {
            $baseStructure = array_merge(
                $baseStructure,
                [
                    'tasks' => [
                        '*' => [
                            'id',
                            'name',
                        ],
                    ],
                    'members' => [
                        '*' => [
                            'id',
                        ],
                    ],
                    'folder' => [
                        'id',
                        'projects' => [
                            '*' => ['id'],
                        ],
                        'space' => ['id'],
                    ],
                ]
            );
        }

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'projects' => [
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

        $this->assertEquals(1, $response->json('data.projects.paginatorInfo.currentPage'));
        $this->assertEquals($expectedTotalCount, $response->json('data.projects.paginatorInfo.total'));

        if ($expectedProjectIds !== null) {
            $this->assertEqualsCanonicalizing(
                array_map(fn ($id) => (string)$id, $expectedProjectIds),
                array_column($response->json('data.projects.data'), 'id'),
            );
        }
    }
}
