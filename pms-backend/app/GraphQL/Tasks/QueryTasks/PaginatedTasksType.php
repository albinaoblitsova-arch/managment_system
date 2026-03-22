<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\QueryTasks;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class PaginatedTasksType extends GraphQLType
{
    protected $attributes = [
        'name' => 'PaginatedTasks',
        'description' => 'A paginated list of tasks',
    ];

    public function fields(): array
    {
        return [
            'data' => [
                'type' => Type::listOf(GraphQL::type('Task')),
                'description' => 'List of tasks',
            ],
            'paginatorInfo' => [
                'type' => GraphQL::type('PaginatorInfo'),
                'description' => 'Pagination information',
            ],
        ];
    }
}
