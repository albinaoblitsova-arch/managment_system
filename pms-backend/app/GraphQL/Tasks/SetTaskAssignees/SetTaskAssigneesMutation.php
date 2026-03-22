<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\SetTaskAssignees;

use App\Models\Task;
use App\Models\User;
use App\Policies\AppPolicyManager;
use App\Rules\TaskAccessible;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class SetTaskAssigneesMutation extends Mutation
{
    protected $attributes = [
        'name' => 'setTaskAssignees',
        'description' => 'Sets users as task assignees or removes all assignees if empty array is provided',
    ];

    public function type(): Type
    {
        return GraphQL::type('Task');
    }

    public function args(): array
    {
        return [
            'task_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The ID of the task to set assignees for',
            ],
            'user_ids' => [
                'type' => Type::listOf(GraphQL::type('NumericString')),
                'description' => 'The list of user IDs to be set as assignees. Empty array removes all assignees.',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'task_id' => ['required', new TaskAccessible()],
            'user_ids' => ['array'],
            'user_ids.*' => ['exists:users,id'],
        ];
    }

    public function resolve($root, array $args)
    {
        /** @var Task $task */
        $task = Task::findOrFail((int)$args['task_id']);
        $assigneeIds = array_map('intval', $args['user_ids'] ?? []);
        $assignees = ($assigneeIds === []) ? [] : User::query()->whereIn('id', $assigneeIds)->get()->all();

        app(AppPolicyManager::class)->authorize('setAssignees', [$task, $assignees]);

        $task->assignees()->sync($assigneeIds);

        return $task->fresh();
    }
}
