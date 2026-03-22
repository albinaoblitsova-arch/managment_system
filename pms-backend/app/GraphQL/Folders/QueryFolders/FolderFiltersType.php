<?php

declare(strict_types=1);

namespace App\GraphQL\Folders\QueryFolders;

use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class FolderFiltersType extends InputType
{
    protected $attributes = [
        'name' => 'FolderFilters',
        'description' => 'Фильтры для запроса папок',
    ];

    public function fields(): array
    {
        return [
            'space_id' => ['type' => Type::listOf(GraphQL::type('NumericString'))],
            'name' => ['type' => Type::string()],
            'is_archived' => ['type' => Type::boolean()],
        ];
    }
}
