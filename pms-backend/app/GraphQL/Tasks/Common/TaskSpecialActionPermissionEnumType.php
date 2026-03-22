<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

use App\Enums\TaskSpecialActionPermission;
use Rebing\GraphQL\Support\EnumType;

class TaskSpecialActionPermissionEnumType extends EnumType
{
    protected $attributes = [
        'name' => 'TaskSpecialActionPermissionEnum',
        'description' => 'Task type for tasks',
        'values' => [
            TaskSpecialActionPermission::CAN_CHANGE_STATUS->name => TaskSpecialActionPermission::CAN_CHANGE_STATUS->value,
            TaskSpecialActionPermission::CAN_CHANGE_START_DATE->name => TaskSpecialActionPermission::CAN_CHANGE_START_DATE->value,
            TaskSpecialActionPermission::CAN_CHANGE_DUE_DATE->name => TaskSpecialActionPermission::CAN_CHANGE_DUE_DATE->value,
        ],
    ];
}
