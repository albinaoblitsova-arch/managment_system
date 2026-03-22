<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\UpdateTask;

use App\GraphQL\Tasks\Common\TaskValidationRules;
use App\Models\Project;
use App\Models\Task;
use App\Policies\AppPolicyManager;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class UpdateTaskMutation extends Mutation
{
    protected $attributes = [
        'name' => 'updateTask',
        'description' => 'Updates an existing task',
    ];

    public function type(): Type
    {
        return GraphQL::type('Task');
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the task to update',
            ],
            'input' => [
                'type' => GraphQL::type('UpdateTaskInput'),
                'description' => 'The input data for updating a task',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return TaskValidationRules::getUpdateRules('input');
    }

    public function resolve($root, array $args)
    {
        $input = $args['input'];
        if (isset($input['cf_people_salesman'])) {
            $input['cf_people_salesman'] = json_decode($input['cf_people_salesman'], true);
        }
        if (isset($input['cf_people_manager'])) {
            $input['cf_people_manager'] = json_decode($input['cf_people_manager'], true);
        }

        /** @var Task $task */
        $task = Task::findOrFail((int)$args['id']);
        $newProject = !isset($input['project_id']) ? null : Project::findOrFail((int)$input['project_id']);
        /** @var Task|null $newParentTask */
        $newParentTask = !isset($input['parent_id']) ? null : Task::findOrFail((int)$input['parent_id']);
        app(AppPolicyManager::class)->authorize('updateViaCommonUpdate', [$task, $newProject]);
        app(AppPolicyManager::class)->authorize('setParentTask', [$task, $newParentTask, $newProject]);

        $updateTaskDTO = new UpdateTaskDTO($input);
        foreach ($updateTaskDTO->toArray() as $field => $value) {
            $task->{$field} = $value;
        }

        if ($task->isDirty('project_id') && $task->parent_id !== null) {
            if (!isset($newParentTask) || $newParentTask->project_id !== $task->project_id) {
                $task->parent_id = null;
            }
        }

        $task->save();

        if ($task->wasChanged('project_id')) {
            $task->children()->update(['project_id' => $task->project_id]);
        }

        if ($input['update_children_status'] && $task->wasChanged('status')) {
            $task->children()->update(['status' => $task->status]);
        }

        return $task;
    }
}
