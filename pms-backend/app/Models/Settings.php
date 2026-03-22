<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @mixin IdeHelperSettings
 */
class Settings extends Model
{
    protected $casts = [
        'created_at' => 'datetime:Y-m-d\TH:i:sP',
        'updated_at' => 'datetime:Y-m-d\TH:i:sP',
    ];

    public function careProject(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function serviceUser(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function cronUser(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function responsibleVacationsUser(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
