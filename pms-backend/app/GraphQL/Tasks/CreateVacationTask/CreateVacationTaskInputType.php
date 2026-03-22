<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\CreateVacationTask;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class CreateVacationTaskInputType extends InputType
{
    protected $attributes = [
        'name' => 'CreateVacationTaskInput',
        'description' => 'Input type for creating a new vacation',
    ];

    public function fields(): array
    {
        return [
            'description' => [
                'type' => Type::string(),
                'description' => 'The description of the task',
            ],
            'start_date' => [
                'type' => Type::nonNull(GraphQL::type('Date')),
                'description' => 'The start date of the vacation',
            ],
            'due_date' => [
                'type' => Type::nonNull(GraphQL::type('Date')),
                'description' => 'The end date of the vacation',
            ],
            'status' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The status of the vacation',
            ],
            'for_user_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'User ID to create the vacation for',
            ],
        ];
    }
}
