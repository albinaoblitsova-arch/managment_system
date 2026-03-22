<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords\UpdateTimeRecord;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class UpdateTimeRecordInputType extends InputType
{
    protected $attributes = [
        'name' => 'UpdateTimeRecordInput',
        'description' => 'Input type for updating an existing time record',
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The ID of the time record to update',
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
                'description' => 'The updated time logged in seconds',
            ],
        ];
    }
}
