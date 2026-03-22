<?php

declare(strict_types=1);

namespace App\Rules;

use App\Models\TimeRecord;
use Illuminate\Database\Eloquent\Model;

final class TimeRecordAccessible extends AbstractAccessible
{
    /** @var class-string<Model>|Model */
    protected Model|string $modelClass = TimeRecord::class;
}
