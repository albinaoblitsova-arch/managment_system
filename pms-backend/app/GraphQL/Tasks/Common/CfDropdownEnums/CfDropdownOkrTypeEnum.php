<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common\CfDropdownEnums;

use App\Enums\CustomFields\CfDropdownOkrType;
use Rebing\GraphQL\Support\EnumType;

class CfDropdownOkrTypeEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CfDropdownOkrTypeEnum',
        'description' => 'Enum для поля cf_dropdown_okr_type',
        'values' => [
            CfDropdownOkrType::KeyResult->name => CfDropdownOkrType::KeyResult->value,
            CfDropdownOkrType::Objective->name => CfDropdownOkrType::Objective->value,
        ],
    ];
}
