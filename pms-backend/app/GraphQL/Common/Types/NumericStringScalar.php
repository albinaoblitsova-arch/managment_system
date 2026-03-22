<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use GraphQL\Error\Error;
use GraphQL\Type\Definition\StringType;
use GraphQL\Type\Definition\Type;

class NumericStringScalar extends StringType
{
    public string $name = 'NumericString';
    public ?string $description = 'Скалярный тип для строк, содержащих только цифры';

    public function serialize($value): string
    {
        $stringValue = (string)$value;

        if (!preg_match('/^[0-9]+$/', $stringValue)) {
            throw new Error("Value must contain only digits, received: {$value}");
        }

        return $stringValue;
    }

    public static function toType(): Type
    {
        return new static();
    }
}
