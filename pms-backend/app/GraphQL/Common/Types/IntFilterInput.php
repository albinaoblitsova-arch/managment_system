<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class IntFilterInput extends InputType
{
    protected $attributes = [
        'name' => 'IntFilter',
        'description' => 'Фильтр для целочисленных полей',
    ];

    public function fields(): array
    {
        return [
            'value' => ['type' => Type::int()],
            'operator' => [
                'type' => GraphQL::type('ComparisonOperatorEnum'),
                'description' => 'Оператор сравнения (EQ, GT, LT, GTE, LTE)',
            ],
        ];
    }
}
