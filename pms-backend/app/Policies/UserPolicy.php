<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function createVacationFor(User $user, User $userToCreateFor): bool
    {
        return $user->id === $userToCreateFor->id || $user->isHr();
    }

    public function updateVacationFor(User $user, User $vacationAssignee): bool
    {
        return $user->id === $vacationAssignee->id || $user->isHr();
    }
}
