<?php

declare(strict_types=1);

namespace App\Models\Vacations;

use Illuminate\Database\Eloquent\Model;

/**
 * @mixin IdeHelperVacationLock
 */
class VacationLock extends Model
{
    public const CHECK_CONSTRAINTS_LOCK_NAME = 'check_constraints_queue';

    public static function acquire(): VacationLock
    {
        return VacationLock::query()->where('name', self::CHECK_CONSTRAINTS_LOCK_NAME)->lockForUpdate()->firstOrFail();
    }
}
