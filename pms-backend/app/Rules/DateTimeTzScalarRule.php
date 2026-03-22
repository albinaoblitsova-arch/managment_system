<?php

declare(strict_types=1);

namespace App\Rules;

use Carbon\Carbon;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class DateTimeTzScalarRule implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (!Carbon::hasFormat($value, 'Y-m-d\TH:i:sP')) {
            $fail('Поле :attribute должно быть датой и временем с часовым поясом в формате ISO 8601 (например, 2023-04-15T14:30:00+03:00).');
        }
    }
}
