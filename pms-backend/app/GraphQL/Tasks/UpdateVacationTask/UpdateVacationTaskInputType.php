<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\UpdateVacationTask;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class UpdateVacationTaskInputType extends InputType
{
    protected $attributes = [
        'name' => 'UpdateVacationTaskInput',
        'description' => 'Input type for updating a vacation',
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the task to update',
            ],
            'description' => [
                'type' => Type::string(),
                'description' => 'The description of the task',
            ],
            'start_date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'The start date of the vacation',
            ],
            'due_date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'The end date of the vacation',
            ],
            'status' => [
                'type' => Type::string(),
                'description' => 'The status of the vacation',
            ],
        ];
    }
}
