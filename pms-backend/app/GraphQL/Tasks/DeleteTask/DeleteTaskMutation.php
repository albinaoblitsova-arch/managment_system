<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\DeleteTask;

use App\Enums\TaskType;
use App\Models\Task;
use App\Policies\AppPolicyManager;
use App\Rules\TaskAccessible;
use GraphQL;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\DB;
use Rebing\GraphQL\Support\Mutation;

class DeleteTaskMutation extends Mutation
{
    protected $attributes = [
        'name' => 'deleteTask',
        'description' => 'Deletes a task',
    ];

    public function type(): Type
    {
        return Type::boolean();
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the task to delete',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', new TaskAccessible()],
        ];
    }

    public function resolve($root, array $args)
    {
        $task = Task::findOrFail((int)$args['id']);
        app(AppPolicyManager::class)->authorize('delete', $task);

        if ($task->type === TaskType::VACATION && $task->children()->exists()) {
            return DB::transaction(function () use ($task) {
                $task->children()->delete();
                return $task->delete();
            });
        }

        return $task->delete();
    }
}
