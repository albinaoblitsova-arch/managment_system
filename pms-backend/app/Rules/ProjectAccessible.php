<?php

declare(strict_types=1);

namespace App\Rules;

use App\Models\Project;
use Illuminate\Database\Eloquent\Model;

final class ProjectAccessible extends AbstractAccessible
{
    /** @var class-string<Model>|Model */
    protected Model|string $modelClass = Project::class;
}
