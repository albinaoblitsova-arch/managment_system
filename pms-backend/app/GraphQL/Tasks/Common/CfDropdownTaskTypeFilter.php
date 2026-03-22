<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class CfDropdownTaskTypeFilter extends InputType
{
    protected $attributes = [
        'name' => 'CfDropdownTaskTypeFilter',
        'description' => 'Фильтр для типа задачи',
    ];

    public function fields(): array
    {
        return [
            'operator' => [
                'type' => GraphQL::type('SetOperatorEnum'),
                'description' => 'Оператор для фильтрации (IN или NOT_IN)',
            ],
            'values' => [
                'type' => Type::listOf(GraphQL::type(Type::string())),
                'description' => 'Список типов задач для фильтрации',
            ],
        ];
    }
}
