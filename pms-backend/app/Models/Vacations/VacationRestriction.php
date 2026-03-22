<?php

declare(strict_types=1);

namespace App\Models\Vacations;

use App\Enums\VacationRestrictionType;
use Illuminate\Database\Eloquent\Model;

/**
 * @mixin IdeHelperVacationRestriction
 */
class VacationRestriction extends Model
{
    protected $casts = [
        'start_date' => 'datetime:Y-m-d',
        'end_date' => 'datetime:Y-m-d',
        'type' => VacationRestrictionType::class,
    ];
}
