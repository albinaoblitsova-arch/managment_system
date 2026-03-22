<?php

declare(strict_types=1);

namespace App\GraphQL\Projects\QueryProjects;

use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class ProjectFiltersType extends InputType
{
    protected $attributes = [
        'name' => 'ProjectFilters',
        'description' => 'Фильтры для запроса проектов',
    ];

    public function fields(): array
    {
        return [
            'folder_id' => ['type' => Type::listOf(GraphQL::type('NumericString'))],
            'space_id' => ['type' => Type::listOf(GraphQL::type('NumericString'))],
            'name' => ['type' => Type::string()],
            'is_archived' => ['type' => Type::boolean()],
            'is_private' => ['type' => Type::boolean()],
            'member_id' => ['type' => Type::listOf(GraphQL::type('NumericString'))],
        ];
    }
}
