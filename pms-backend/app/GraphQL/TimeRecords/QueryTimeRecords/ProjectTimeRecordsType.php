<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords\QueryTimeRecords;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class ProjectTimeRecordsType extends GraphQLType
{
    protected $attributes = [
        'name' => 'ProjectTimeRecords',
        'description' => 'Time records grouped by project',
    ];

    public function fields(): array
    {
        return [
            'project' => [
                'type' => Type::nonNull(GraphQL::type('Project')),
                'description' => 'The project object',
            ],
            'time_records' => [
                'type' => Type::listOf(GraphQL::type('ProjectTimeRecord')),
                'description' => 'List of time records for this project',
            ],
        ];
    }
}
