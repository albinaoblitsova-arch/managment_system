<?php

declare(strict_types=1);

namespace App\Rules;

use App\Models\Task;
use Illuminate\Database\Eloquent\Model;

final class TaskAccessible extends AbstractAccessible
{
    /** @var class-string<Model>|Model */
    protected Model|string $modelClass = Task::class;
}
