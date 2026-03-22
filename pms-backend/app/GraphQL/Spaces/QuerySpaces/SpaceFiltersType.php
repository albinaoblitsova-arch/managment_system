<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces\QuerySpaces;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class SpaceFiltersType extends InputType
{
    protected $attributes = [
        'name' => 'SpaceFilters',
        'description' => 'Фильтры для запроса пространств',
    ];

    public function fields(): array
    {
        return [
            'name' => ['type' => Type::string()],
            'is_private' => ['type' => Type::boolean()],
            'is_archived' => ['type' => Type::boolean()],
        ];
    }
}
