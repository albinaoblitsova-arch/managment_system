<?php

declare(strict_types=1);

namespace App\Rules;

use App\Models\Comment;
use Illuminate\Database\Eloquent\Model;

final class CommentAccessible extends AbstractAccessible
{
    /** @var class-string<Model>|Model */
    protected Model|string $modelClass = Comment::class;
}
