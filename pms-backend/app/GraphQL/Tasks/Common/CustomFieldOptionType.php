<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Type as GraphQLType;

class CustomFieldOptionType extends GraphQLType
{
    protected $attributes = [
        'name' => 'CustomFieldOption',
        'description' => 'Опция кастомного поля',
    ];

    public function fields(): array
    {
        return [
            'value' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'Имя кейса опции (используется как значение)',
            ],
            'label' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'Значение кейса опции (используется как метка)',
            ],
        ];
    }
}
