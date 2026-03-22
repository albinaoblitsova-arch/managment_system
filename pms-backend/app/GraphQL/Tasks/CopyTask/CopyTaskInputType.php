<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\CopyTask;

use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class CopyTaskInputType extends InputType
{
    protected $attributes = [
        'name' => 'CopyTaskInput',
        'description' => 'Input for task copying',
    ];

    public function fields(): array
    {
        return [
            'task_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'ID of the task to copy',
            ],
            'new_name' => [
                'type' => Type::string(),
                'description' => 'New name for the copied task',
            ],
            'copy_dates' => [
                'type' => Type::boolean(),
                'defaultValue' => false,
            ],
            'copy_custom_fields' => [
                'type' => Type::boolean(),
                'defaultValue' => false,
            ],
            'copy_estimate' => [
                'type' => Type::boolean(),
                'defaultValue' => false,
            ],
            'copy_assignees' => [
                'type' => Type::boolean(),
                'defaultValue' => false,
            ],
            'copy_comments' => [
                'type' => Type::boolean(),
                'defaultValue' => false,
            ],
            'copy_subtasks' => [
                'type' => Type::boolean(),
                'defaultValue' => false,
            ],
        ];
    }
}
