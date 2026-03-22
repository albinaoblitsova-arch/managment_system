<?php

declare(strict_types=1);

namespace App\Models\Vacations;

use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;

class Vacation
{
    private Carbon $startDate;
    private Carbon $endDate;
    /** @var array<int, User> */
    private array $assigneesById;
    /** @var array<int, list<User>> */
    private array $guildIdToAssignees;

    public function __construct(Task $task)
    {
        $prepareDate = function (Carbon $date): Carbon {
            return $date->copy()->setTimezone(config('app.timezone'))->startOfDay();
        };
        $this->startDate = $prepareDate($task->start_date);
        $this->endDate = $prepareDate($task->due_date);

        $assigneesById = [];
        $guildIdToAssignees = [];
        foreach ($task->assignees as $assignee) {
            $assigneesById[$assignee->id] = $assignee;
            if ($assignee->guild_id !== null) {
                $guildIdToAssignees[$assignee->guild_id][] = $assignee;
            }
        }
        $this->assigneesById = $assigneesById;
        $this->guildIdToAssignees = $guildIdToAssignees;
    }

    public function getStartDate(): Carbon
    {
        return $this->startDate->copy();
    }

    public function getEndDate(): Carbon
    {
        return $this->endDate->copy();
    }

    public function hasAssignee(int $assigneeId): bool
    {
        return isset($this->assigneesById[$assigneeId]);
    }

    /** @return list<User> */
    public function getAssignees(): array
    {
        return array_values($this->assigneesById);
    }

    public function isForGuild(int $guildId): bool
    {
        return isset($this->guildIdToAssignees[$guildId]);
    }

    /** @return list<User> */
    public function getGuildAssignees(int $guildId): array
    {
        return $this->guildIdToAssignees[$guildId] ?? [];
    }
}
