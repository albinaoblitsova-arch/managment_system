<?php

declare(strict_types=1);

namespace App\GraphQL\Comments\QueryComments;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class PaginatedCommentsType extends GraphQLType
{
    protected $attributes = [
        'name' => 'PaginatedComments',
        'description' => 'A paginated list of comments',
    ];

    public function fields(): array
    {
        return [
            'data' => [
                'type' => Type::listOf(GraphQL::type('Comment')),
                'description' => 'List of comments',
            ],
            'paginatorInfo' => [
                'type' => GraphQL::type('PaginatorInfo'),
                'description' => 'Pagination information',
            ],
        ];
    }
}
