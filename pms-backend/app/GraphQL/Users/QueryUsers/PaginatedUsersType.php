<?php

declare(strict_types=1);

namespace App\GraphQL\Users\QueryUsers;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class PaginatedUsersType extends GraphQLType
{
    protected $attributes = [
        'name' => 'PaginatedUsers',
        'description' => 'A paginated list of users',
    ];

    public function fields(): array
    {
        return [
            'data' => [
                'type' => Type::listOf(GraphQL::type('User')),
                'description' => 'List of users',
            ],
            'paginatorInfo' => [
                'type' => GraphQL::type('PaginatorInfo'),
                'description' => 'Pagination information',
            ],
        ];
    }
}
