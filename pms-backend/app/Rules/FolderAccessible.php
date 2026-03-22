<?php

declare(strict_types=1);

namespace App\Rules;

use App\Models\Folder;
use Illuminate\Database\Eloquent\Model;

final class FolderAccessible extends AbstractAccessible
{
    /** @var class-string<Model>|Model */
    protected Model|string $modelClass = Folder::class;
}
