<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords\QueryTimeRecords;

use App\Models\Task;
use App\Models\TimeRecord;
use App\Models\User;
use App\Policies\AppPolicyManager;
use App\Rules\TaskAccessible;
use App\Rules\UserAccessible;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Query;

class UserTaskTimeRecordsQuery extends Query
{
    protected $attributes = [
        'name' => 'userTaskTimeRecords',
        'description' => 'Returns all time records for the current user for a specific task',
    ];

    public function type(): Type
    {
        return Type::listOf(GraphQL::type('TimeRecord'));
    }

    public function args(): array
    {
        return [
            'task_id' => [
                'name' => 'task_id',
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The ID of the task',
            ],
            'user_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'The ID of the user to view time records for',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'task_id' => ['required', new TaskAccessible()],
            'user_id' => ['nullable', new UserAccessible()],
        ];
    }

    public function resolve($root, array $args)
    {
        /** @var User $user */
        $user = Auth::user();

        $task = Task::findOrFail($args['task_id']);
        $userId = $args['user_id'] ?? $user->id;
        app(AppPolicyManager::class)->authorize('viewAny', [TimeRecord::class, $task]);

        return TimeRecord::query()
            ->where('user_id', $userId)
            ->where('task_id', $task->id)
            ->orderByDesc('date')
            ->get();
    }
}
