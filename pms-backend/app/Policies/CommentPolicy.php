<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Comment;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

class CommentPolicy
{
    public function view(User $user, Comment $comment): bool
    {
        return Gate::forUser($user)->allows('view', $comment->task);
    }

    public function create(User $user, Task $task): bool
    {
        return Gate::forUser($user)->allows('view', $task);
    }

    public function update(User $user, Comment $comment): bool
    {
        return Gate::forUser($user)->allows('view', $comment) && $this->isAuthor($user, $comment);
    }

    public function delete(User $user, Comment $comment): bool
    {
        return Gate::forUser($user)->allows('view', $comment) && $this->isAuthor($user, $comment);
    }

    private function isAuthor(User $user, Comment $comment): bool
    {
        return $user->id === $comment->author_id;
    }
}
