<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class FloatFilterInput extends InputType
{
    protected $attributes = [
        'name' => 'FloatFilter',
        'description' => 'Фильтр для полей с плавающей точкой',
    ];

    public function fields(): array
    {
        return [
            'value' => ['type' => Type::float()],
            'operator' => [
                'type' => GraphQL::type('ComparisonOperatorEnum'),
                'description' => 'Оператор сравнения (EQ, GT, LT, GTE, LTE)',
            ],
        ];
    }
}
