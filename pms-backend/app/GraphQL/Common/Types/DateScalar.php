<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use Carbon\Carbon;
use GraphQL\Type\Definition\StringType;
use GraphQL\Type\Definition\Type;

class DateScalar extends StringType
{
    public string $name = 'Date';
    public ?string $description = 'Скалярный тип даты в формате Y-m-d';

    public function serialize($value): string
    {
        if ($value instanceof Carbon) {
            return $value->format('Y-m-d');
        }
        return Carbon::parse($value)->format('Y-m-d');
    }

    public static function toType(): Type
    {
        return new static();
    }
}
