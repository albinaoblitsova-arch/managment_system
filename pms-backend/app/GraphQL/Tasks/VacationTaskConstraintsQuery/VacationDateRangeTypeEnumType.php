<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\VacationTaskConstraintsQuery;

use App\Enums\VacationDateRangeTypeEnum;
use Rebing\GraphQL\Support\EnumType;

class VacationDateRangeTypeEnumType extends EnumType
{
    protected $attributes = [
        'name' => 'VacationDateRangeTypeEnum',
        'description' => 'Date range type for vacation date ranges',
        'values' => [
            VacationDateRangeTypeEnum::ALLOWED->name => VacationDateRangeTypeEnum::ALLOWED->value,
            VacationDateRangeTypeEnum::ALLOWED_WITH_WARNING->name => VacationDateRangeTypeEnum::ALLOWED_WITH_WARNING->value,
            VacationDateRangeTypeEnum::BANNED_GUILD_CONFLICTS_RED->name => VacationDateRangeTypeEnum::BANNED_GUILD_CONFLICTS_RED->value,
            VacationDateRangeTypeEnum::BANNED_OTHER_REASONS_GREY->name => VacationDateRangeTypeEnum::BANNED_OTHER_REASONS_GREY->value,
        ],
    ];
}
