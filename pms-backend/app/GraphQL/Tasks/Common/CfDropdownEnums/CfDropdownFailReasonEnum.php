<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common\CfDropdownEnums;

use App\Enums\CustomFields\CfDropdownFailReason;
use Rebing\GraphQL\Support\EnumType;

class CfDropdownFailReasonEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CfDropdownFailReasonEnum',
        'description' => 'Enum для поля cf_dropdown_fail_reason',
        'values' => [
            CfDropdownFailReason::ChooseOthers->name => CfDropdownFailReason::ChooseOthers->value,
            CfDropdownFailReason::DoItThemselves->name => CfDropdownFailReason::DoItThemselves->value,
            CfDropdownFailReason::Expensive->name => CfDropdownFailReason::Expensive->value,
            CfDropdownFailReason::NeedDisappeared->name => CfDropdownFailReason::NeedDisappeared->value,
            CfDropdownFailReason::NotInterested->name => CfDropdownFailReason::NotInterested->value,
            CfDropdownFailReason::ImpossibleToMake->name => CfDropdownFailReason::ImpossibleToMake->value,
            CfDropdownFailReason::NoBudget->name => CfDropdownFailReason::NoBudget->value,
            CfDropdownFailReason::NoSpecialists->name => CfDropdownFailReason::NoSpecialists->value,
            CfDropdownFailReason::Probivon->name => CfDropdownFailReason::Probivon->value,
            CfDropdownFailReason::ProjectFrozenOrPaused->name => CfDropdownFailReason::ProjectFrozenOrPaused->value,
            CfDropdownFailReason::Disappeared->name => CfDropdownFailReason::Disappeared->value,
        ],
    ];
}
