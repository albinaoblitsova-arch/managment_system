<?php

declare(strict_types=1);

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Eloquent\Model;

abstract class AbstractAccessible implements ValidationRule
{
    /** @var class-string<Model>|Model */
    protected Model|string $modelClass;

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (!$this->modelClass::query()->where('id', $value)->exists()) {
            $fail('The selected :attribute is invalid.');
        }
    }
}
