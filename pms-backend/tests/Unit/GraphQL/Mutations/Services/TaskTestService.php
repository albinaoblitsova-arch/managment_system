<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Services;

use App\Enums\SpecialTaskType;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use Carbon\Carbon;

final class TaskTestService
{
    public function makeQueryParameters(int $first): array
    {
        return [
            'query' => '
                query($first: Int!) {
                    tasks(first: $first) {
                        data {
                            id
                        }
                        paginatorInfo {
                            total
                            currentPage
                        }
                    }
                }
            ',
            'variables' => [
                'first' => $first,
            ],
        ];
    }

    public function makeSingleTaskQueryParameters(int $id, string $fields): array
    {
        return [
            'query' => "
                query(\$id: NumericString!) {
                    tasks(id: \$id) {
                        data {
                            id
                            {$fields}
                        }
                    }
                }
            ",
            'variables' => [
                'id' => (string)$id,
            ],
        ];
    }

    public function makeCreateTaskParameters(array $taskData, bool $returnId): array
    {
        $fields = implode("\n", array_keys($taskData));
        if ($returnId) {
            $fields .= "\nid";
        }
        return [
            'query' => "
                mutation createTask(\$input: CreateTaskInput!) {
                    createTask(input: \$input) {
                        id
                        {$fields}
                    }
                }
            ",
            'variables' => [
                'input' => $taskData,
            ],
        ];
    }

    public function makeCreateSpecialTaskParameters(array $taskData, SpecialTaskType $specialTaskType): array
    {
        $fields = implode("\n", array_keys($taskData));

        return [
            'query' => "
                mutation createSpecialTaskMutation(\$input: CreateTaskInput!, \$special_task_type: SpecialTaskTypeEnum!) {
                    createSpecialTaskMutation(input: \$input, special_task_type: \$special_task_type) {
                        id
                        {$fields}
                    }
                }
            ",
            'variables' => [
                'input' => $taskData,
                'special_task_type' => $specialTaskType->name,
            ],
        ];
    }

    public function makeUpdateVacationTaskParameters(
        int $taskId,
        ?string $description,
        ?Carbon $startDate,
        ?Carbon $dueDate,
        ?string $status,
    ): array {
        $input = ['id' => (string)$taskId];
        if ($description !== null) {
            $input['description'] = $description;
        }
        if ($startDate !== null) {
            $input['start_date'] = $startDate->format('Y-m-d');
        }
        if ($dueDate !== null) {
            $input['due_date'] = $dueDate->format('Y-m-d');
        }
        if ($status !== null) {
            $input['status'] = $status;
        }
        return [
            'query' => '
                mutation updateVacationTaskMutation($input: UpdateVacationTaskInput!) {
                    updateVacationTaskMutation(input: $input) {
                        id
                        description
                        start_date
                        due_date
                        status
                        disallowed_statuses
                        special_action_permissions
                    }
                }
            ',
            'variables' => ['input' => $input],
        ];
    }

    public function makeCreateVacationTaskParameters(
        ?string $description,
        Carbon $startDate,
        Carbon $dueDate,
        string $status,
        ?int $forUserId,
    ): array {
        return [
            'query' => '
                mutation createVacationTaskMutation($input: CreateVacationTaskInput!) {
                    createVacationTaskMutation(input: $input) {
                        id
                        name
                        description
                        start_date
                        due_date
                        status
                        author_id
                        project {
                            id
                        }
                        children {
                            name
                            status
                            assignees {
                                id
                            }
                            author_id
                            due_date
                        }
                        assignees {
                            id
                        }
                        disallowed_statuses
                        special_action_permissions
                    }
                }
            ',
            'variables' => [
                'input' => [
                    'description' => $description,
                    'start_date' => $startDate->format('Y-m-d'),
                    'due_date' => $dueDate->format('Y-m-d'),
                    'status' => $status,
                    'for_user_id' => ($forUserId === null) ? null : (string)$forUserId,
                ],
            ],
        ];
    }

    public function makeCreateCareTaskParameters(array $taskData): array
    {
        return [
            'query' => '
                mutation createCareTask($title: String!, $description: String, $is_anonymous: Boolean!) {
                    createCareTask(title: $title, description: $description, is_anonymous: $is_anonymous)
                }
            ',
            'variables' => $taskData,
        ];
    }

    public function makeUpdateTaskParameters(int|string $taskId, array $updateData, bool $updateChildrenStatus = false): array
    {
        if (isset($updateData['status'])) {
            $updateData['status'] = $updateData['status']->value;
        }

        $fields = implode("\n", array_keys($updateData));
        return [
            'query' => "
                mutation updateTask(\$id: NumericString!, \$input: UpdateTaskInput!) {
                    updateTask(id: \$id, input: \$input) {
                        id
                        {$fields}
                    }
                }
            ",
            'variables' => [
                'id' => (string)$taskId,
                'input' => array_merge($updateData, ['update_children_status' => $updateChildrenStatus]),
            ],
        ];
    }

    public function makeDeleteTaskParameters(int|string $taskId): array
    {
        return [
            'query' => '
                mutation deleteTask($id: NumericString!) {
                    deleteTask(id: $id)
                }
            ',
            'variables' => [
                'id' => (string)$taskId,
            ],
        ];
    }

    public function makeCreateCommentParameters(int|string $taskId, string $text): array
    {
        $commentData = [
            'task_id' => (string)$taskId,
            'text' => $text,
        ];
        $fields = implode("\n", array_keys($commentData));
        return [
            'query' => "
                mutation createComment(\$input: CreateCommentInput!) {
                    createComment(input: \$input) {
                        id
                        author_id
                        {$fields}
                    }
                }
            ",
            'variables' => [
                'input' => $commentData,
            ],
        ];
    }

    public function makeUpdateCommentParameters(int|string $commentId, string $text): array
    {
        $updateData = [
            'text' => $text,
        ];
        $fields = implode("\n", array_keys($updateData));
        return [
            'query' => "
                mutation updateComment(\$id: NumericString!, \$input: UpdateCommentInput!) {
                    updateComment(id: \$id, input: \$input) {
                        id
                        {$fields}
                    }
                }
            ",
            'variables' => [
                'id' => (string)$commentId,
                'input' => $updateData,
            ],
        ];
    }

    public function makeDeleteCommentParameters(int|string $commentId): array
    {
        return [
            'query' => '
                mutation deleteComment($id: NumericString!) {
                    deleteComment(id: $id)
                }
            ',
            'variables' => [
                'id' => (string)$commentId,
            ],
        ];
    }

    public function makeSetTaskAssigneesParameters(int|string $taskId, array $userIds): array
    {
        return [
            'query' => '
                mutation setTaskAssignees($task_id: NumericString!, $user_ids: [NumericString!]!) {
                    setTaskAssignees(task_id: $task_id, user_ids: $user_ids) {
                        id
                        assignees {
                            id
                        }
                    }
                }
            ',
            'variables' => [
                'task_id' => (string)$taskId,
                'user_ids' => array_map(fn ($userId) => (string)$userId, $userIds),
            ],
        ];
    }

    public function makeSetTaskEstimateParameters(int|string $taskId, int $estimate): array
    {
        return [
            'query' => 'mutation setTaskEstimate($id: NumericString!, $input: SetTaskEstimateInput!) {setTaskEstimate(id: $id, input: $input) {id estimate}}',
            'variables' => ['id' => (string)$taskId, 'input' => ['estimate' => $estimate]]];
    }

    public function makeSetTaskInitialEstimateParameters(int|string $taskId, ?string $initialEstimate): array
    {
        return [
            'query' => 'mutation setTaskInitialEstimate($id: NumericString!, $input: SetTaskInitialEstimateInput!) {setTaskInitialEstimate(id: $id, input: $input) {id customFields {name value type}}}',
            'variables' => ['id' => (string)$taskId, 'input' => ['cf_number_initial_estimate' => $initialEstimate]]];
    }

    public function createPublicTask(): Task
    {
        $publicSpace = Space::factory()->create(['is_private' => false, 'name' => 'Projects']);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        return Task::factory()->create(['project_id' => $publicProject->id]);
    }
}
