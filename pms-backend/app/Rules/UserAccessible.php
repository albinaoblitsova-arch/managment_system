<?php

declare(strict_types=1);

namespace App\Rules;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

final class UserAccessible extends AbstractAccessible
{
    /** @var class-string<Model>|Model */
    protected Model|string $modelClass = User::class;
}
