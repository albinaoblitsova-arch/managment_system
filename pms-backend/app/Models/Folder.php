<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Auth;

/**
 * @mixin IdeHelperFolder
 */
class Folder extends Model
{
    use HasFactory;
    use SoftDeletes;

    public $timestamps = false;

    protected $casts = [
        'is_archived' => 'boolean',
        'lists_synchronized_at' => 'datetime:Y-m-d\TH:i:sP',
    ];

    public function space(): BelongsTo
    {
        return $this->belongsTo(Space::class);
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class)->orderBy('name');
    }

    public function members(): BelongsToMany
    {
        // this relationship is slightly broken and should only be used with utmost care
        // joins and grouping are not supported in most laravel relation actions
        return $this->belongsToMany(User::class, 'project_members', 'projects.folder_id', 'member_id')
            ->join('projects', 'projects.id', '=', 'project_members.project_id')
            ->groupBy([
                'users.id',
                'projects.folder_id',
                'project_members.member_id',
            ]);
    }

    protected static function booted(): void
    {
        static::addGlobalScope('folderAccessible', function (Builder $builder): void {
            $user = Auth::user();

            $builder->whereHas('space');

            if ($user->is_alien ?? true) {
                $builder->whereHas('projects', function (Builder $query) use ($user): void {
                    $query
                        ->withoutGlobalScope('projectAccessible')
                        ->join('project_members', 'project_members.project_id', '=', 'projects.id')
                        ->where('project_members.member_id', $user->id ?? null);
                });
            }
        });
    }
}
