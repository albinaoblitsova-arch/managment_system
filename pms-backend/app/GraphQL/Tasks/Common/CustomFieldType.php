<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class CustomFieldType extends GraphQLType
{
    protected $attributes = [
        'name' => 'CustomField',
        'description' => 'Кастомное поле задачи',
    ];

    public function fields(): array
    {
        return [
            'type' => [
                'type' => Type::nonNull(GraphQL::type('CustomFieldTypeEnum')),
                'description' => 'Тип кастомного поля',
            ],
            'name' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'Название кастомного поля',
            ],
            'value' => [
                'type' => Type::string(),
                'description' => 'Значение кастомного поля',
                'resolve' => function ($root) {
                    return is_array($root['value']) ? json_encode($root['value']) : $root['value'];
                },
            ],
            'options' => [
                'type' => Type::listOf(GraphQL::type('CustomFieldOption')),
                'description' => 'Опции для выпадающего списка',
            ],
        ];
    }
}
