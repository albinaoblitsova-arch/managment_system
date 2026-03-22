<?php

declare(strict_types=1);

namespace App\Models\Vacations;

use Illuminate\Database\Eloquent\Model;

/**
 * @mixin IdeHelperVacationWave
 */
class VacationWave extends Model
{
    protected $casts = [
        'start_date' => 'datetime:Y-m-d',
        'end_date' => 'datetime:Y-m-d',
        'is_active' => 'boolean',
    ];
}
