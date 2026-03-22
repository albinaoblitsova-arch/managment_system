<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Auth;

/**
 * @mixin IdeHelperSpace
 */
class Space extends Model
{
    use HasFactory;
    use SoftDeletes;

    public $timestamps = false;

    protected $casts = [
        'is_private' => 'boolean',
        'is_archived' => 'boolean',
        'folders_synchronized_at' => 'datetime:Y-m-d\TH:i:sP',
        'lists_synchronized_at' => 'datetime:Y-m-d\TH:i:sP',
    ];

    public function folders(): HasMany
    {
        return $this->hasMany(Folder::class)->orderBy('name');
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class)->orderBy('name');
    }

    public function members(): BelongsToMany
    {
        // this relationship is slightly broken and should only be used with utmost care
        // joins and grouping are not supported in most laravel relation actions
        return $this->belongsToMany(User::class, 'project_members', 'projects.space_id', 'member_id')
            ->join('projects', 'projects.id', '=', 'project_members.project_id')
            ->groupBy([
                'users.id',
                'projects.space_id',
                'project_members.member_id',
            ]);
    }

    protected static function booted(): void
    {
        static::addGlobalScope('spaceAccessible', function (Builder $builder): void {
            $builder->where(function (Builder $query): void {
                $user = Auth::user();

                $query->orWhereHas('projects', function (Builder $query) use ($user): void {
                    $query
                        ->withoutGlobalScope('projectAccessible')
                        ->join('project_members', 'project_members.project_id', '=', 'projects.id')
                        ->where('project_members.member_id', $user->id ?? null);
                });

                if (!($user->is_alien ?? true)) {
                    $query->orWhere('is_private', false);
                }
            });
        });
    }
}
