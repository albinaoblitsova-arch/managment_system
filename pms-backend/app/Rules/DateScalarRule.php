<?php

declare(strict_types=1);

namespace App\Rules;

use Carbon\Carbon;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class DateScalarRule implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (!Carbon::hasFormat($value, 'Y-m-d')) {
            $fail('Поле :attribute должно быть датой в формате YYYY-MM-DD.');
        }
    }
}
