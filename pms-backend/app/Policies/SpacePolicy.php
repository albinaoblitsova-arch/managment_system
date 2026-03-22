<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Space;
use App\Models\User;

class SpacePolicy
{
    public function view(User $user, Space $space): bool
    {
        if ($user->is_alien || $space->is_private) {
            return $this->isSpaceMember($user, $space);
        }
        return true;
    }

    public function create(User $user): bool
    {
        return false;
    }

    public function update(User $user, Space $space): bool
    {
        return false;
    }

    public function delete(User $user, Space $space): bool
    {
        return false
            && $space->projects()->withoutGlobalScope('projectAccessible')->doesntExist();
    }

    private function isSpaceMember(User $user, Space $space): bool
    {
        if ($space->relationLoaded('members')) {
            return $space->members->where('id', $user->id)->isNotEmpty();
        }
        return $space->members()->where('member_id', $user->id)->first() !== null;
    }
}
