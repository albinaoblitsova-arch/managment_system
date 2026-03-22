<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

use App\Enums\CustomFieldType;
use App\Models\Task;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class TaskType extends GraphQLType
{
    protected $attributes = [
        'name' => 'Task',
        'description' => 'A task',
        'model' => Task::class,
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the task',
            ],
            'weeek_id' => [
                'type' => Type::int(),
                'description' => 'The id of the task in Weeek',
            ],
            'project_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the project this task belongs to',
            ],
            'parent_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'The id of the parent task',
            ],
            'name' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The name of the task',
            ],
            'description' => [
                'type' => Type::string(),
                'description' => 'The description of the task',
            ],
            'status' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The status of the task',
            ],
            'type' => [
                'type' => GraphQL::type('TaskTypeEnum'),
                'description' => 'The type of the task',
            ],
            'created_at' => [
                'type' => Type::nonNull(GraphQL::type('DateTimeTz')),
                'description' => 'The creation date and time of the task',
            ],
            'updated_at' => [
                'type' => Type::nonNull(GraphQL::type('DateTimeTz')),
                'description' => 'The last update date and time of the task',
            ],
            'author_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the user who created this task',
            ],
            'due_date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'The due date of the task',
            ],
            'start_date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'The start date of the task',
            ],
            'estimate' => [
                'type' => Type::int(),
                'description' => 'The estimated time for the task, in minutes',
                'alias' => 'estimate_in_minutes',
            ],
            'initial_estimate' => [
                'type' => Type::string(),
                'description' => 'Initial estimate for the task',
                'alias' => 'cf_number_initial_estimate',
            ],
            'customFields' => [
                'type' => Type::listOf(GraphQL::type('CustomField')),
                'description' => 'Массив кастомных полей задачи',
                'resolve' => function ($root, $args) {
                    return $this->resolveCustomFields($root);
                },
            ],
            'disallowed_statuses' => [
                'type' => Type::listOf(Type::nonNull(Type::string())),
                'description' => 'Statuses current user is not allowed to set',
                'resolve' => function (Task $task): array {
                    $result = [];
                    foreach (app(TaskService::class)->getDisallowedStatuses($task->type) as $status) {
                        $result[] = $status->value;
                    }
                    return $result;
                },
            ],
            'special_action_permissions' => [
                'type' => Type::listOf(GraphQL::type('TaskSpecialActionPermissionEnum')),
                'description' => 'List of special action permissions',
                'resolve' => function (Task $task): array {
                    return app(TaskService::class)->getSpecialActionPermissions($task->type, $task->status);
                },
            ],
            'validation_errors' => [
                'type' => Type::listOf(Type::string()),
                'description' => 'List of task validation errors',
                'resolve' => function (Task $task): array {
                    return app(TaskService::class)->getValidationErrors($task);
                },
            ],
            'project' => [
                'type' => GraphQL::type('Project'),
                'description' => 'The project this task belongs to',
            ],
            'parent' => [
                'type' => GraphQL::type('Task'),
                'description' => 'The parent task',
            ],
            'children' => [
                'type' => Type::listOf(GraphQL::type('Task')),
                'description' => 'The child tasks',
            ],
            'author' => [
                'type' => GraphQL::type('User'),
                'description' => 'The user who created this task',
            ],
            'assignees' => [
                'type' => Type::listOf(GraphQL::type('User')),
                'description' => 'The users assigned to this task',
            ],
            'comments' => [
                'type' => Type::listOf(GraphQL::type('Comment')),
                'description' => 'Комментарии к этой задаче, отсортированные по дате и времени',
                'resolve' => function ($root, $args) {
                    return $root->comments()
                        ->orderBy('datetime', 'asc')
                        ->get();
                },
            ],
            'lastComment' => [
                'type' => GraphQL::type('Comment'),
                'description' => 'The last comment on this task',
            ],
            'total_time_recorded' => [
                'type' => Type::nonNull(Type::int()),
                'description' => 'The total time recorded for this task in seconds',
                'resolve' => function (Task $root, $args) {
                    return $root->timeRecords->sum('time_in_seconds');
                },
            ],
            'time_recorded_by_users' => [
                'type' => Type::nonNull(Type::listOf(GraphQL::type('UserTimeRecord'))),
                'description' => 'A list of logged time for each user',
                'resolve' => function ($root, $args) {
                    // @var Task $root
                    return $root->timeRecords()->get();
                },
            ],
            'is_bug_on_prod' => [
                'type' => Type::boolean(),
                'description' => 'Whether the task describes a bug in production environment',
            ],
        ];
    }

    private function resolveCustomFields(Task $task): array
    {
        $customFields = [];
        $availableFields = $task->getAvailableCustomFields();

        foreach ($availableFields as $field) {
            $fieldType = CustomFieldType::fromFieldName($field);
            $customFields[] = [
                'type' => $fieldType,
                'name' => $field,
                'value' => $task->{$field},
                'options' => $fieldType === CustomFieldType::Dropdown
                    ? $task->getDropdownCustomFieldOptions($field)
                    : null,
            ];
        }
        return $customFields;
    }
}
