<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\VacationTaskConstraintsQuery;

use App\Enums\VacationTaskPermissionEnum;
use Rebing\GraphQL\Support\EnumType;

class VacationTaskPermissionEnumType extends EnumType
{
    protected $attributes = [
        'name' => 'VacationTaskPermissionEnum',
        'description' => 'Permission to ignore a constraint',
        'values' => [
            VacationTaskPermissionEnum::CAN_CREATE_FOR_OTHER_PEOPLE->name => VacationTaskPermissionEnum::CAN_CREATE_FOR_OTHER_PEOPLE->value,
            VacationTaskPermissionEnum::CAN_UPDATE_FOR_OTHER_PEOPLE->name => VacationTaskPermissionEnum::CAN_UPDATE_FOR_OTHER_PEOPLE->value,
            VacationTaskPermissionEnum::EXCEED_DAYS_LEFT->name => VacationTaskPermissionEnum::EXCEED_DAYS_LEFT->value,
            VacationTaskPermissionEnum::EXCEED_REMAINING_DAYS_IN_MONTH->name => VacationTaskPermissionEnum::EXCEED_REMAINING_DAYS_IN_MONTH->value,
            VacationTaskPermissionEnum::IGNORE_BANNED_GUILD_CONFLICTS_RED->name => VacationTaskPermissionEnum::IGNORE_BANNED_GUILD_CONFLICTS_RED->value,
            VacationTaskPermissionEnum::IGNORE_BANNED_OTHER_REASONS_GREY->name => VacationTaskPermissionEnum::IGNORE_BANNED_OTHER_REASONS_GREY->value,
        ],
    ];
}
