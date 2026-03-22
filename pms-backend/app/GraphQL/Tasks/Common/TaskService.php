<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

use App\Enums\TaskSpecialActionPermission;
use App\Enums\TaskStatus;
use App\Enums\TaskType;
use App\Enums\VacationTaskPermissionEnum;
use App\GraphQL\Tasks\CreateTask\CreateTaskDTO;
use App\Models\Task;
use App\Models\User;
use App\Services\VacationTaskConstraints\VacationTaskConstraintsService;
use Auth;

class TaskService
{
    private const RESTRICTED_VACATION_TASK_STATUSES = [TaskStatus::Approved, TaskStatus::Executed];

    public function createTask(CreateTaskDTO $dto): Task
    {
        $task = new Task();
        foreach ($dto->toArray() as $field => $value) {
            $task->{$field} = $value;
        }
        $task->access_to_comments_was_denied = false;
        $task->save();

        return $task;
    }

    /** @return list<TaskStatus> */
    public function getDisallowedStatuses(TaskType $taskType): array
    {
        $statuses = [];
        if ($taskType === TaskType::VACATION && !$this->isCurrentUserHr()) {
            $statuses = self::RESTRICTED_VACATION_TASK_STATUSES;
        }
        return $statuses;
    }

    /** @return list<TaskSpecialActionPermission> */
    public function getSpecialActionPermissions(TaskType $taskType, string $taskStatus): array
    {
        if (
            $taskType === TaskType::VACATION && !$this->isCurrentUserHr()
            && in_array(TaskStatus::from($taskStatus), self::RESTRICTED_VACATION_TASK_STATUSES, true)
        ) {
            return [];
        }
        return TaskSpecialActionPermission::cases();
    }

    /** @return list<string> */
    public function getValidationErrors(Task $task): array
    {
        $result = [];
        if ($task->type === TaskType::VACATION) {
            $permissionToError = [
                VacationTaskPermissionEnum::EXCEED_DAYS_LEFT->value => 'Превышено допустимое количество дней отпуска в году',
                VacationTaskPermissionEnum::EXCEED_REMAINING_DAYS_IN_MONTH->value => 'Превышено допустимое количество дней отпуска в месяце',
                VacationTaskPermissionEnum::IGNORE_BANNED_GUILD_CONFLICTS_RED->value => 'Конфликт с отпуском других сотрудников',
                VacationTaskPermissionEnum::IGNORE_BANNED_OTHER_REASONS_GREY->value => 'Отпуск находится в недоступном для отпусков периоде',
            ];
            /** @var User $currentUser */
            $currentUser = Auth::user();
            $assignee = $task->assignees->first();
            $forUser = $assignee ?? $currentUser;
            $permissions = app(VacationTaskConstraintsService::class)->getRequiredPermissionsList($currentUser, $forUser, $task);
            foreach ($permissions as $permission) {
                $error = $permissionToError[$permission->value] ?? null;
                if ($error !== null) {
                    $result[] = $error;
                }
            }
        }
        return $result;
    }

    private function isCurrentUserHr(): bool
    {
        /** @var User $user */
        $user = Auth::user();
        return $user->isHr();
    }
}
