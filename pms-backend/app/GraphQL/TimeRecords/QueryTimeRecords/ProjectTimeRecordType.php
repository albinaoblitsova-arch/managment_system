<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords\QueryTimeRecords;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class ProjectTimeRecordType extends GraphQLType
{
    protected $attributes = [
        'name' => 'ProjectTimeRecord',
        'description' => 'Time record with task name',
    ];

    public function fields(): array
    {
        return [
            'task' => [
                'type' => Type::nonNull(GraphQL::type('Task')),
                'description' => 'The Task object',
            ],
            'time_record' => [
                'type' => GraphQL::type('TimeRecord'),
                'description' => 'The time record object',
            ],
        ];
    }
}
