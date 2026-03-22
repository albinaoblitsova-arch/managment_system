<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\ProjectMemberFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * @mixin IdeHelperProjectMember
 */
class ProjectMember extends Pivot
{
    use HasFactory;

    public $timestamps = false;

    protected $table = 'project_members';

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(User::class, 'member_id');
    }

    protected static function newFactory()
    {
        return ProjectMemberFactory::new();
    }
}
