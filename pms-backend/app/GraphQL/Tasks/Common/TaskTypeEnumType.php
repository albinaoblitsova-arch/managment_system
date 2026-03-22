<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

use App\Enums\TaskType as TaskTypeEnum;
use Rebing\GraphQL\Support\EnumType;

class TaskTypeEnumType extends EnumType
{
    protected $attributes = [
        'name' => 'TaskTypeEnum',
        'description' => 'Task type for tasks',
        'values' => [
            TaskTypeEnum::REGULAR->name => TaskTypeEnum::REGULAR->value,
            TaskTypeEnum::VACATION->name => TaskTypeEnum::VACATION->value,
            TaskTypeEnum::BIRTHDAY->name => TaskTypeEnum::BIRTHDAY->value,
        ],
    ];
}
