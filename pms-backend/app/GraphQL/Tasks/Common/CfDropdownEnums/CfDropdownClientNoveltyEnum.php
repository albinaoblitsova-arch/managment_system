<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common\CfDropdownEnums;

use App\Enums\CustomFields\CfDropdownClientNovelty;
use Rebing\GraphQL\Support\EnumType;

class CfDropdownClientNoveltyEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CfDropdownClientNoveltyEnum',
        'description' => 'Enum для поля cf_dropdown_client_novelty',
        'values' => [
            CfDropdownClientNovelty::Existing->name => CfDropdownClientNovelty::Existing->value,
            CfDropdownClientNovelty::New->name => CfDropdownClientNovelty::New->value,
        ],
    ];
}
