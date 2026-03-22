<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common\CfDropdownEnums;

use App\Enums\CustomFields\CfDropdownScope;
use Rebing\GraphQL\Support\EnumType;

class CfDropdownScopeEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CfDropdownScopeEnum',
        'description' => 'Enum для поля cf_dropdown_scope',
        'values' => [
            CfDropdownScope::Addition->name => CfDropdownScope::Addition->value,
            CfDropdownScope::Bug->name => CfDropdownScope::Bug->value,
            CfDropdownScope::Change->name => CfDropdownScope::Change->value,
        ],
    ];
}
