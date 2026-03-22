<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\CreateCareTask;

use App\Enums\TaskStatus;
use App\Enums\TaskType;
use App\GraphQL\Tasks\Common\TaskService;
use App\GraphQL\Tasks\CreateTask\CreateTaskDTO;
use App\Models\Settings;
use App\Models\User;
use Carbon\Carbon;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\Mutation;

class CreateCareTaskMutation extends Mutation
{
    protected $attributes = [
        'name' => 'createCareTask',
        'description' => 'Creates a new task for the care department',
    ];

    public function type(): Type
    {
        return Type::boolean();
    }

    public function args(): array
    {
        return [
            'title' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The title of the task',
            ],
            'description' => [
                'type' => Type::string(),
                'description' => 'The description of the task',
            ],
            'is_anonymous' => [
                'type' => Type::nonNull(Type::boolean()),
                'description' => 'Indicates that the application is anonymous',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'is_anonymous' => ['required', 'boolean'],
        ];
    }

    public function resolve($root, array $args)
    {
        $input = $args;

        /** @var User $user */
        $user = Auth::user();

        $taskTitle = $input['is_anonymous'] ? $input['title'] : "{$user->name} - {$input['title']}";

        $settings = app(Settings::class);

        $createTaskDTO = new CreateTaskDTO([
            'project_id' => $settings->project_id,
            'name' => $taskTitle,
            'description' => $input['description'],
            'author_id' => $settings->service_user_id,
            'status' => TaskStatus::Open->value,
            'due_date' => Carbon::today(),
            'is_bug_on_prod' => false,
            'type' => TaskType::REGULAR,
        ]);

        $task = app(TaskService::class)->createTask($createTaskDTO);
        $task->assignees()->sync([$settings->service_user_id]);

        return true;
    }
}
