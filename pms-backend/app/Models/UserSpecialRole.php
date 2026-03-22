<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\UserSpecialRoleEnum;
use Illuminate\Database\Eloquent\Model;

/**
 * @mixin IdeHelperUserSpecialRole
 */
class UserSpecialRole extends Model
{
    protected $casts = [
        'role' => UserSpecialRoleEnum::class,
    ];
}
