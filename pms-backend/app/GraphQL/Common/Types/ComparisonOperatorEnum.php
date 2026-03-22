<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use App\Enums\ComparisonOperator;
use Rebing\GraphQL\Support\EnumType;

class ComparisonOperatorEnum extends EnumType
{
    protected $attributes = [
        'name' => 'ComparisonOperatorEnum',
        'description' => 'Операторы сравнения для фильтров',
        'values' => [
            ComparisonOperator::EQ->name => ComparisonOperator::EQ->value,
            ComparisonOperator::NEQ->name => ComparisonOperator::NEQ->value,
            ComparisonOperator::GT->name => ComparisonOperator::GT->value,
            ComparisonOperator::LT->name => ComparisonOperator::LT->value,
            ComparisonOperator::GTE->name => ComparisonOperator::GTE->value,
            ComparisonOperator::LTE->name => ComparisonOperator::LTE->value,
        ],
    ];
}
