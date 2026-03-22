<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

use App\Enums\CustomFieldType;
use Rebing\GraphQL\Support\EnumType;

class CustomFieldTypeEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CustomFieldTypeEnum',
        'description' => 'Типы кастомных полей',
        'values' => [
            CustomFieldType::People->name => CustomFieldType::People->value,
            CustomFieldType::Dropdown->name => CustomFieldType::Dropdown->value,
            CustomFieldType::Phone->name => CustomFieldType::Phone->value,
            CustomFieldType::ShortText->name => CustomFieldType::ShortText->value,
            CustomFieldType::Url->name => CustomFieldType::Url->value,
            CustomFieldType::Number->name => CustomFieldType::Number->value,
            CustomFieldType::Money->name => CustomFieldType::Money->value,
            CustomFieldType::Email->name => CustomFieldType::Email->value,
        ],
    ];
}
