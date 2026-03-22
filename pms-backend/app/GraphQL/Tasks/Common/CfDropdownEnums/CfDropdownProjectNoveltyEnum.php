<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common\CfDropdownEnums;

use App\Enums\CustomFields\CfDropdownProjectNovelty;
use Rebing\GraphQL\Support\EnumType;

class CfDropdownProjectNoveltyEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CfDropdownProjectNoveltyEnum',
        'description' => 'Enum для поля cf_dropdown_project_novelty',
        'values' => [
            CfDropdownProjectNovelty::New->name => CfDropdownProjectNovelty::New->value,
            CfDropdownProjectNovelty::Upsell->name => CfDropdownProjectNovelty::Upsell->value,
        ],
    ];
}
