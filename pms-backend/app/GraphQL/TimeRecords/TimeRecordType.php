<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords;

use App\Models\TimeRecord;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class TimeRecordType extends GraphQLType
{
    protected $attributes = [
        'name' => 'TimeRecord',
        'description' => 'A time record',
        'model' => TimeRecord::class,
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the time record',
            ],
            'task_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the task this time record belongs to',
            ],
            'user_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the user this time record belongs to',
            ],
            'time_in_seconds' => [
                'type' => Type::nonNull(Type::int()),
                'description' => 'The time in seconds recorded',
            ],
            'date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'The date of the time record',
            ],
        ];
    }
}
