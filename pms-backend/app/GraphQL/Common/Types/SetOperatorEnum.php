<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use App\Enums\SetOperator;
use Rebing\GraphQL\Support\EnumType;

class SetOperatorEnum extends EnumType
{
    protected $attributes = [
        'name' => 'SetOperatorEnum',
        'description' => 'Операторы для работы с множествами',
        'values' => [
            SetOperator::IN->name => SetOperator::IN->value,
            SetOperator::NOT_IN->name => SetOperator::NOT_IN->value,
        ],
    ];
}
