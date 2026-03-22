<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\UserSpecialRoleEnum;
use App\Models\Vacations\VacationWave;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * @mixin IdeHelperUser
 */
class User extends Authenticatable implements FilamentUser
{
    use HasApiTokens;
    use HasFactory;
    use Notifiable;

    public $timestamps = false;

    protected $hidden = [
        'google_token',
    ];

    protected $casts = [
        'created_at' => 'datetime:Y-m-d\TH:i:sP',
        'updated_at' => 'datetime:Y-m-d\TH:i:sP',
        'avatar_url_updated_at' => 'datetime:Y-m-d\TH:i:sP',
        'google_token_validated_at' => 'datetime:Y-m-d\TH:i:sP',
        'deactivated_at' => 'datetime:Y-m-d\TH:i:sP',
        'current_employment_start_date' => 'datetime:Y-m-d',
        'full_time_equivalent' => 'float',
    ];

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class, 'author_id');
    }

    public function projects(): BelongsToMany
    {
        return $this->belongsToMany(Project::class, 'project_members', 'member_id', 'project_id')
            ->using(ProjectMember::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class, 'author_id');
    }

    public function assignedTasks(): BelongsToMany
    {
        return $this->belongsToMany(Task::class, 'task_assignees', 'user_id', 'task_id');
    }

    public function guild(): BelongsTo
    {
        return $this->belongsTo(Guild::class);
    }

    public function vacationWaves(): BelongsToMany
    {
        return $this->belongsToMany(VacationWave::class, 'vacation_wave_users')->withTimestamps();
    }

    public function specialRoles(): HasMany
    {
        return $this->hasMany(UserSpecialRole::class);
    }

    public function isHr(): bool
    {
        return $this->specialRoles->where('role', UserSpecialRoleEnum::HR)->isNotEmpty();
    }

    public function isCLevel(): bool
    {
        return $this->specialRoles->where('role', UserSpecialRoleEnum::C_LEVEL)->isNotEmpty();
    }

    public function canAccessPanel(Panel $panel): bool
    {
        $this->loadMissing('specialRoles');

        return $this->isCLevel() && $this->deactivated_at === null;
    }

    public function getNickname(): string
    {
        if ($this->email === null) {
            return $this->name;
        }
        return explode('@', $this->email)[0];
    }
}
