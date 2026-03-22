<?php

declare(strict_types=1);

namespace App\GraphQL\Folders\QueryFolders;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class PaginatedFoldersType extends GraphQLType
{
    protected $attributes = [
        'name' => 'PaginatedFolders',
        'description' => 'A paginated list of folders',
    ];

    public function fields(): array
    {
        return [
            'data' => [
                'type' => Type::listOf(GraphQL::type('Folder')),
                'description' => 'List of folders',
            ],
            'paginatorInfo' => [
                'type' => GraphQL::type('PaginatorInfo'),
                'description' => 'Pagination information',
            ],
        ];
    }
}
