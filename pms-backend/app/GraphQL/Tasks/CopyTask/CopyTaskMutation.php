<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\CopyTask;

use App\Models\Task;
use App\Policies\AppPolicyManager;
use App\Rules\TaskAccessible;
use App\Services\TaskCopyService;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class CopyTaskMutation extends Mutation
{
    protected $attributes = [
        'name' => 'copyTask',
        'description' => 'Copies a task with specified options',
    ];

    public function type(): Type
    {
        return GraphQL::type('Task');
    }

    public function args(): array
    {
        return [
            'input' => ['type' => GraphQL::type('CopyTaskInput')],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'input' => ['required', 'array'],
            'input.task_id' => ['required', new TaskAccessible()],
            'input.new_name' => ['string', 'max:250'],
        ];
    }

    public function resolve($root, array $args)
    {
        $input = $args['input'];

        /** @var Task $task */
        $task = Task::findOrFail((int)$input['task_id']);

        app(AppPolicyManager::class)->authorize('view', [$task]);
        app(AppPolicyManager::class)->authorize('create', [Task::class, $task->project]);

        return app(TaskCopyService::class)->copy(
            $task,
            $input['new_name'] ?? $task->name,
            $input['copy_dates'],
            $input['copy_custom_fields'],
            $input['copy_estimate'],
            $input['copy_assignees'],
            $input['copy_comments'],
            $input['copy_subtasks'],
        );
    }
}
