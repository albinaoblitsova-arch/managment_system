<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

use App\Enums\SpecialTaskType;
use Rebing\GraphQL\Support\EnumType;

class SpecialTaskTypeEnum extends EnumType
{
    protected $attributes = [
        'name' => 'SpecialTaskTypeEnum',
        'description' => 'Special task type',
        'values' => [
            SpecialTaskType::BIRTHDAYS->name => SpecialTaskType::BIRTHDAYS->value,
        ],
    ];
}
