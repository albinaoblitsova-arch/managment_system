<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces\QuerySpaces;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class PaginatedSpacesType extends GraphQLType
{
    protected $attributes = [
        'name' => 'PaginatedSpaces',
        'description' => 'A paginated list of spaces',
    ];

    public function fields(): array
    {
        return [
            'data' => [
                'type' => Type::listOf(GraphQL::type('Space')),
                'description' => 'List of spaces',
            ],
            'paginatorInfo' => [
                'type' => GraphQL::type('PaginatorInfo'),
                'description' => 'Pagination information',
            ],
        ];
    }
}
