<?php

declare(strict_types=1);

namespace App\Enums;

enum CustomFieldType: string
{
    case People = 'People';
    case Dropdown = 'Dropdown';
    case Phone = 'Phone';
    case ShortText = 'ShortText';
    case Url = 'Url';
    case Number = 'Number';
    case Money = 'Money';
    case Email = 'Email';

    public static function fromFieldName(string $fieldName): self
    {
        if (str_contains($fieldName, 'cf_dropdown')) {
            return self::Dropdown;
        }
        if (str_contains($fieldName, 'cf_people')) {
            return self::People;
        }
        if (str_contains($fieldName, 'cf_phone')) {
            return self::Phone;
        }
        if (str_contains($fieldName, 'cf_short_text')) {
            return self::ShortText;
        }
        if (str_contains($fieldName, 'cf_url')) {
            return self::Url;
        }
        if (str_contains($fieldName, 'cf_number')) {
            return self::Number;
        }
        if (str_contains($fieldName, 'cf_money')) {
            return self::Money;
        }
        if (str_contains($fieldName, 'cf_email')) {
            return self::Email;
        }

        return self::ShortText;
    }
}
