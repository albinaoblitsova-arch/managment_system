<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class DateFilterInput extends InputType
{
    protected $attributes = [
        'name' => 'DateFilter',
        'description' => 'Фильтр для полей с датами',
    ];

    public function fields(): array
    {
        return [
            'date' => ['type' => Type::string()],
            'operator' => ['type' => GraphQL::type('ComparisonOperatorEnum')],
        ];
    }
}
