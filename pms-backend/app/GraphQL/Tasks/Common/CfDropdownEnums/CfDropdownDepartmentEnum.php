<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common\CfDropdownEnums;

use App\Enums\CustomFields\CfDropdownDepartment;
use Rebing\GraphQL\Support\EnumType;

class CfDropdownDepartmentEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CfDropdownDepartmentEnum',
        'description' => 'Enum для поля cf_dropdown_department',
        'values' => [
            CfDropdownDepartment::Administration->name => CfDropdownDepartment::Administration->value,
            CfDropdownDepartment::BD->name => CfDropdownDepartment::BD->value,
            CfDropdownDepartment::DA->name => CfDropdownDepartment::DA->value,
            CfDropdownDepartment::Dev->name => CfDropdownDepartment::Dev->value,
        ],
    ];
}
