<?php

declare(strict_types=1);

namespace App\Policies;

use Illuminate\Support\Facades\Gate;
use Rebing\GraphQL\Error\AuthorizationError;

final class AppPolicyManager
{
    public function authorize(...$parameters): void
    {
        if (Gate::denies(...$parameters)) {
            throw new AuthorizationError('Unauthorized.');
        }
    }
}
