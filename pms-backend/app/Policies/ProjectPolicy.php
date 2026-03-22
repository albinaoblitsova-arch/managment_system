<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Project;
use App\Models\Space;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

class ProjectPolicy
{
    public function view(User $user, Project $project): bool
    {
        $space = $project->space;
        $hasAccessToSpace = Gate::forUser($user)->allows('view', $space);
        if ($user->is_alien || $space->is_private || $project->is_private) {
            $hasAccessToProject = $this->isProjectMember($user, $project);
            return $hasAccessToSpace && $hasAccessToProject;
        }
        return $hasAccessToSpace;
    }

    public function create(User $user, Space $space): bool
    {
        return Gate::forUser($user)->allows('view', $space);
    }

    public function update(User $user, Project $project): bool
    {
        return Gate::forUser($user)->allows('view', $project);
    }

    public function delete(User $user, Project $project): bool
    {
        return Gate::forUser($user)->allows('view', $project);
    }

    public function addUser(User $user, Project $project): bool
    {
        return Gate::forUser($user)->allows('view', $project)
            && $this->isProjectMember($user, $project);
    }

    public function removeUser(User $user, Project $project, User $userToRemove): bool
    {
        return Gate::forUser($user)->allows('view', $project)
            && $this->isProjectMember($user, $project)
            && $user->id !== $userToRemove->id;
    }

    private function isProjectMember(User $user, Project $project): bool
    {
        if ($project->relationLoaded('members')) {
            return $project->members->where('id', $user->id)->isNotEmpty();
        }
        return $project->members()->where('member_id', $user->id)->exists();
    }
}
