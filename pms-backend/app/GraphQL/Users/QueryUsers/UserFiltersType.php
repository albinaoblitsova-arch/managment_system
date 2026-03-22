<?php

declare(strict_types=1);

namespace App\GraphQL\Users\QueryUsers;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class UserFiltersType extends InputType
{
    protected $attributes = [
        'name' => 'UserFilters',
        'description' => 'Фильтры для запроса пользователей',
    ];

    public function fields(): array
    {
        return [
            'name' => ['type' => Type::string()],
            'email' => ['type' => Type::string()],
        ];
    }
}
