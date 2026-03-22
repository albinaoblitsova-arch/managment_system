<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Task;
use App\Models\TimeRecord;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Gate;

class TimeRecordPolicy
{
    private const UNRESTRICTED_GUILDS = [
        'Project Managers',
        'Digital Project Managers',
        'Top Managers',
        'Business Development Managers',
        'Support Managers',
    ];

    public function viewAny(User $user, Task $task): bool
    {
        return Gate::forUser($user)->allows('view', $task);
    }

    public function view(User $user, TimeRecord $timeRecord): bool
    {
        return Gate::forUser($user)->allows('view', $timeRecord->task);
    }

    public function create(User $user, Task $task, Carbon $date, int $userId): bool
    {
        return Gate::forUser($user)->allows('view', $task) && $this->canLogTime($user, $task, $date, $userId);
    }

    public function update(User $user, TimeRecord $timeRecord, Carbon $date, int $userId): bool
    {
        return Gate::forUser($user)->allows('view', $timeRecord) && $this->canLogTime($user, $timeRecord->task, $date, $userId);
    }

    public function delete(User $user, TimeRecord $timeRecord): bool
    {
        return Gate::forUser($user)->allows('view', $timeRecord) && $this->canLogTime($user, $timeRecord->task, $timeRecord->date, $timeRecord->user_id);
    }

    private function canLogTime(User $actingUser, Task $task, Carbon $date, int $targetUserId): bool
    {
        $guildName = $actingUser->guild->name ?? null;

        if ($guildName !== null && in_array($guildName, self::UNRESTRICTED_GUILDS, true)) {
            return true;
        }

        return $actingUser->id === $targetUserId
            && $this->isDateValid($date, $task);
    }

    private function isDateValid(Carbon $date, Task $task): bool
    {
        $earliestAllowedDate = Carbon::yesterday();

        if ($task->project->name === 'JSA') {
            $earliestAllowedDate = $earliestAllowedDate->subDay();
        }

        return $date->greaterThanOrEqualTo($earliestAllowedDate)
            && $date->lessThan(Carbon::tomorrow());
    }
}
