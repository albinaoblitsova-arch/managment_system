<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use Rebing\GraphQL\Support\EnumType;

class SortDirectionEnum extends EnumType
{
    protected $attributes = [
        'name' => 'SortDirection',
        'description' => 'Direction for sorting',
        'values' => [
            'ASC' => 'ASC',
            'DESC' => 'DESC',
        ],
    ];
}
