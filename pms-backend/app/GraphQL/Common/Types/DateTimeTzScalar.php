<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use Carbon\Carbon;
use GraphQL\Type\Definition\StringType;
use GraphQL\Type\Definition\Type;

class DateTimeTzScalar extends StringType
{
    public string $name = 'DateTimeTz';
    public ?string $description = 'Скалярный тип даты и времени с учетом часового пояса в формате ISO 8601';

    public function serialize($value): string
    {
        if ($value instanceof Carbon) {
            return $value->toIso8601String();
        }
        return Carbon::parse($value)->toIso8601String();
    }

    public static function toType(): Type
    {
        return new static();
    }
}
