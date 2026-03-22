<?php

declare(strict_types=1);

namespace App\GraphQL\Projects\QueryProjects;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class PaginatedProjectsType extends GraphQLType
{
    protected $attributes = [
        'name' => 'PaginatedProjects',
        'description' => 'A paginated list of projects',
    ];

    public function fields(): array
    {
        return [
            'data' => [
                'type' => Type::listOf(GraphQL::type('Project')),
                'description' => 'List of projects',
            ],
            'paginatorInfo' => [
                'type' => GraphQL::type('PaginatorInfo'),
                'description' => 'Pagination information',
            ],
        ];
    }
}
