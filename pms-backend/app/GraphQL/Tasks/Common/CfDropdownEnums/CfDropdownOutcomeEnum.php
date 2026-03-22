<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common\CfDropdownEnums;

use App\Enums\CustomFields\CfDropdownOutcome;
use Rebing\GraphQL\Support\EnumType;

class CfDropdownOutcomeEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CfDropdownOutcomeEnum',
        'description' => 'Enum для поля cf_dropdown_outcome',
        'values' => [
            CfDropdownOutcome::Lost->name => CfDropdownOutcome::Lost->value,
            CfDropdownOutcome::Won->name => CfDropdownOutcome::Won->value,
        ],
    ];
}
