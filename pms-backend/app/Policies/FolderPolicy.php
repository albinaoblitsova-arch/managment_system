<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Folder;
use App\Models\Space;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

class FolderPolicy
{
    public function view(User $user, Folder $folder): bool
    {
        $hasAccessToSpace = Gate::forUser($user)->allows('view', $folder->space);
        if ($user->is_alien) {
            $hasAccessToProjects = $this->isProjectsMember($user, $folder);
            return $hasAccessToSpace && $hasAccessToProjects;
        }
        return $hasAccessToSpace;
    }

    public function create(User $user, Space $space): bool
    {
        return Gate::forUser($user)->allows('view', $space);
    }

    public function update(User $user, Folder $folder): bool
    {
        return Gate::forUser($user)->allows('view', $folder);
    }

    public function delete(User $user, Folder $folder): bool
    {
        return Gate::forUser($user)->allows('view', $folder)
            && $folder->projects()->withoutGlobalScope('projectAccessible')->doesntExist();
    }

    private function isProjectsMember(User $user, Folder $folder): bool
    {
        if ($folder->relationLoaded('members')) {
            return $folder->members->where('id', $user->id)->isNotEmpty();
        }
        return $folder->members()->where('member_id', $user->id)->first() !== null;
    }
}
