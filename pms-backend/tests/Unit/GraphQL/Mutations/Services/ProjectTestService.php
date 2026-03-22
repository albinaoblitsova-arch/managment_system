<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Services;

final class ProjectTestService
{
    public function makeProjectsQueryParameters(int $requestedPageCount): array
    {
        return [
            'query' => '
                query($count: Int!) {
                    projects(first: $count) {
                        data {
                            id
                            name
                            description
                            is_archived
                            is_private
                        }
                        paginatorInfo {
                            total
                            currentPage
                        }
                    }
                }
            ',
            'variables' => [
                'count' => $requestedPageCount,
            ],
        ];
    }

    public function makeCreateProjectParameters(array $projectData, ?string $extraResponseFields = null): array
    {
        $fields = implode("\n", array_keys($projectData));
        if ($extraResponseFields !== null) {
            $fields .= "\n" . $extraResponseFields;
        }
        return [
            'query' => "
                mutation createProject(\$input: CreateProjectInput!) {
                    createProject(input: \$input) {
                        id
                        {$fields}
                    }
                }
            ",
            'variables' => [
                'input' => $projectData,
            ],
        ];
    }

    public function makeUpdateProjectParameters(int|string $projectId, array $updateData): array
    {
        $fields = implode("\n", array_keys($updateData));
        return [
            'query' => "
                mutation updateProject(\$id: NumericString!, \$input: UpdateProjectInput!) {
                    updateProject(id: \$id, input: \$input) {
                        id
                        {$fields}
                    }
                }
            ",
            'variables' => [
                'id' => (string)$projectId,
                'input' => $updateData,
            ],
        ];
    }

    public function makeDeleteProjectParameters(int|string $projectId): array
    {
        return [
            'query' => '
                mutation deleteProject($id: NumericString!) {
                    deleteProject(id: $id)
                }
            ',
            'variables' => [
                'id' => (string)$projectId,
            ],
        ];
    }

    public function makeAddUserToProjectParameters(int|string $projectId, int|string $userId): array
    {
        return [
            'query' => '
                mutation addUserToProject($project_id: NumericString!, $user_id: NumericString!) {
                    addUserToProject(project_id: $project_id, user_id: $user_id) {
                        id
                        members {
                            id
                        }
                    }
                }
            ',
            'variables' => [
                'project_id' => (string)$projectId,
                'user_id' => (string)$userId,
            ],
        ];
    }

    public function makeRemoveUserFromProjectParameters(int|string $projectId, int|string $userId): array
    {
        return [
            'query' => '
                mutation removeUserFromProject($project_id: NumericString!, $user_id: NumericString!) {
                    removeUserFromProject(project_id: $project_id, user_id: $user_id) {
                        id
                        members {
                            id
                        }
                    }
                }
            ',
            'variables' => [
                'project_id' => (string)$projectId,
                'user_id' => (string)$userId,
            ],
        ];
    }
}
