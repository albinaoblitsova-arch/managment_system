<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\CreateSpecialTask;

use App\Enums\SpecialTaskType;
use App\Enums\TaskType;
use App\GraphQL\Tasks\Common\TaskValidationRules;
use App\GraphQL\Tasks\CreateTask\CreateTaskDTO;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Policies\AppPolicyManager;
use App\Services\SpecialTaskService;
use GraphQL;
use GraphQL\Error\Error;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\Mutation;

class CreateSpecialTaskMutation extends Mutation
{
    protected $attributes = [
        'name' => 'createSpecialTaskMutation',
        'description' => 'Creates a new task using automation',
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
            'special_task_type' => [
                'type' => Type::nonNull(GraphQL::type('SpecialTaskTypeEnum')),
                'description' => 'The behavioral type',
            ],
        ];
    }

    public function resolve($root, array $args)
    {
        $input = $args['input'];
        $specialTaskType = $args['special_task_type'];

        /** @var Project $project */
        $project = Project::findOrFail((int)$input['project_id']);
        app(AppPolicyManager::class)->authorize('create', [Task::class, $project]);

        /** @var User $user */
        $user = Auth::user();

        $taskType = [
            SpecialTaskType::BIRTHDAYS->value => TaskType::BIRTHDAY,
        ][$specialTaskType] ?? TaskType::REGULAR;

        $createTaskDTO = new CreateTaskDTO(array_merge($input, [
            'author_id' => $user->id,
            'is_bug_on_prod' => false,
            'type' => $taskType,
        ]));

        $specialTaskService = app(SpecialTaskService::class);
        if ($specialTaskType === SpecialTaskType::BIRTHDAYS->value) {
            $task = $specialTaskService->processBirthdayRequest($createTaskDTO);
        } else {
            throw new Error('Unhandled special task type');
        }

        return $task;
    }

    protected function rules(array $args = []): array
    {
        return TaskValidationRules::getBaseRules('input');
    }
}
