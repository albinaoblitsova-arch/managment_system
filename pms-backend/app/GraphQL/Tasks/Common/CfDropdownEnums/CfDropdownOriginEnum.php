<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common\CfDropdownEnums;

use App\Enums\CustomFields\CfDropdownOrigin;
use Rebing\GraphQL\Support\EnumType;

class CfDropdownOriginEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CfDropdownOriginEnum',
        'description' => 'Enum для поля cf_dropdown_origin',
        'values' => [
            CfDropdownOrigin::ClientViaDev->name => CfDropdownOrigin::ClientViaDev->value,
            CfDropdownOrigin::ClientViaMarketing->name => CfDropdownOrigin::ClientViaMarketing->value,
            CfDropdownOrigin::ClientViaSupport->name => CfDropdownOrigin::ClientViaSupport->value,
            CfDropdownOrigin::Marketing->name => CfDropdownOrigin::Marketing->value,
            CfDropdownOrigin::Support->name => CfDropdownOrigin::Support->value,
            CfDropdownOrigin::UserViaDev->name => CfDropdownOrigin::UserViaDev->value,
            CfDropdownOrigin::UserViaSupport->name => CfDropdownOrigin::UserViaSupport->value,
        ],
    ];
}
