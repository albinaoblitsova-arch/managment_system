<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common\CfDropdownEnums;

use App\Enums\CustomFields\CfDropdownProjectType;
use Rebing\GraphQL\Support\EnumType;

class CfDropdownProjectTypeEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CfDropdownProjectTypeEnum',
        'description' => 'Enum для поля cf_dropdown_project_type',
        'values' => [
            CfDropdownProjectType::Cashback->name => CfDropdownProjectType::Cashback->value,
            CfDropdownProjectType::Context->name => CfDropdownProjectType::Context->value,
            CfDropdownProjectType::DesignFix->name => CfDropdownProjectType::DesignFix->value,
            CfDropdownProjectType::DevFix->name => CfDropdownProjectType::DevFix->value,
            CfDropdownProjectType::DevTM->name => CfDropdownProjectType::DevTM->value,
            CfDropdownProjectType::DigitalAgency->name => CfDropdownProjectType::DigitalAgency->value,
            CfDropdownProjectType::Email->name => CfDropdownProjectType::Email->value,
            CfDropdownProjectType::IG->name => CfDropdownProjectType::IG->value,
            CfDropdownProjectType::SEO->name => CfDropdownProjectType::SEO->value,
            CfDropdownProjectType::Support->name => CfDropdownProjectType::Support->value,
        ],
    ];
}
