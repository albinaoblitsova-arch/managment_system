<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\QueryTasks;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class TaskStatusFilter extends InputType
{
    protected $attributes = [
        'name' => 'TaskStatusFilter',
        'description' => 'Фильтр для статусов задач',
    ];

    public function fields(): array
    {
        return [
            'operator' => [
                'type' => GraphQL::type('SetOperatorEnum'),
                'description' => 'Оператор для фильтрации (IN или NOT_IN)',
            ],
            'values' => [
                'type' => Type::listOf(Type::string()),
                'description' => 'Список статусов для фильтрации',
            ],
        ];
    }
}
