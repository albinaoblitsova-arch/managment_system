<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\TaskAssigneeFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * @mixin IdeHelperTaskAssignee
 */
class TaskAssignee extends Pivot
{
    use HasFactory;

    public $timestamps = false;

    protected $table = 'task_assignees';

    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    protected static function newFactory()
    {
        return TaskAssigneeFactory::new();
    }
}
