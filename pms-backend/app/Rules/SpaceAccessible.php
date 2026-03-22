<?php

declare(strict_types=1);

namespace App\Rules;

use App\Models\Space;
use Illuminate\Database\Eloquent\Model;

final class SpaceAccessible extends AbstractAccessible
{
    /** @var class-string<Model>|Model */
    protected Model|string $modelClass = Space::class;
}
