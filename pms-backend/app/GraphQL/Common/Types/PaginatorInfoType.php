<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Type as GraphQLType;

class PaginatorInfoType extends GraphQLType
{
    protected $attributes = [
        'name' => 'PaginatorInfo',
        'description' => 'Information about pagination',
    ];

    public function fields(): array
    {
        return [
            'currentPage' => [
                'type' => Type::int(),
                'description' => 'Current page number',
            ],
            'perPage' => [
                'type' => Type::int(),
                'description' => 'Number of items per page',
            ],
            'total' => [
                'type' => Type::int(),
                'description' => 'Total number of items',
            ],
            'lastPage' => [
                'type' => Type::int(),
                'description' => 'Number of the last available page',
            ],
        ];
    }
}
