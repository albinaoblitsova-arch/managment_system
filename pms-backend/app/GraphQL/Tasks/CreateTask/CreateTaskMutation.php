<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\CreateTask;

use App\Enums\TaskType;
use App\GraphQL\Tasks\Common\TaskService;
use App\GraphQL\Tasks\Common\TaskValidationRules;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Policies\AppPolicyManager;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class CreateTaskMutation extends Mutation
{
    protected $attributes = [
        'name' => 'createTask',
        'description' => 'Creates a new task',
    ];

    public function type(): Type
    {
        return GraphQL::type('Task');
    }

    public function args(): array
    {
        return [
            'input' => [
                'type' => GraphQL::type('CreateTaskInput'),
                'description' => 'The input data for creating a task',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return TaskValidationRules::getBaseRules('input');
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

        /** @var Project $project */
        $project = Project::findOrFail((int)$input['project_id']);
        /** @var Task|null $parentTask */
        $parentTask = !isset($input['parent_id']) ? null : Task::findOrFail((int)$input['parent_id']);
        app(AppPolicyManager::class)->authorize('create', [Task::class, $project]);
        app(AppPolicyManager::class)->authorize('setParentTask', [Task::class, null, $parentTask, $project]);

        /** @var User $user */
        $user = Auth::user();

        $createTaskDTO = new CreateTaskDTO(array_merge($input, ['author_id' => $user->id, 'type' => TaskType::REGULAR]));

        return app(TaskService::class)->createTask($createTaskDTO);
    }
}
