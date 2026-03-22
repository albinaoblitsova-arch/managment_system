<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords\CreateTimeRecord;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class CreateTimeRecordInputType extends InputType
{
    protected $attributes = [
        'name' => 'CreateTimeRecordInput',
        'description' => 'Input type for creating a new time record',
    ];

    public function fields(): array
    {
        return [
            'task_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The ID of the task',
            ],
            'user_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'The ID of the user the time record is for',
            ],
            'date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'The date of the time record',
            ],
            'time_in_seconds' => [
                'type' => Type::nonNull(Type::int()),
                'description' => 'The time logged in seconds',
            ],
        ];
    }
}
