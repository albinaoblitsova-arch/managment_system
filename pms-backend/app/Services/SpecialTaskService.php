<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\BirthdaySubTaskType;
use App\Enums\TaskStatus;
use App\Enums\TaskType;
use App\Enums\VacationSubTaskType;
use App\GraphQL\Tasks\Common\TaskService;
use App\GraphQL\Tasks\CreateTask\CreateTaskDTO;
use App\Models\Settings;
use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;
use GraphQL\Error\Error;

readonly class SpecialTaskService
{
    public function __construct(private TaskService $taskService) {}

    public function createVacation(CreateTaskDTO $taskDTO, User $userToCreateVacationFor): Task
    {
        $taskDTO->populate(['name' => sprintf('%s - Vacation', $userToCreateVacationFor->getNickname())]);

        $task = $this->createTask($taskDTO, $userToCreateVacationFor->id);

        $makeName = fn (Task $mainTask, VacationSubTaskType $type) => "{$mainTask->name}: {$type->value}";

        $this->createSubtask(
            $task,
            $makeName($task, VacationSubTaskType::APPROVE),
            app(Settings::class)->responsible_vacations_user_id,
            TaskStatus::Open,
            Carbon::today(),
        );

        $this->createSubtask(
            $task,
            $makeName($task, VacationSubTaskType::TRANSFER_RESPONSIBILITIES),
            $userToCreateVacationFor->id,
            TaskStatus::Open,
            $task->start_date->copy()->subDays(3),
        );

        return $task;
    }

    public function processBirthdayRequest(CreateTaskDTO $taskDTO): Task
    {
        $task = $this->createTask($taskDTO, null);
        $userNickname = $this->extractUserNicknameFromTaskName($task->name);

        $makeName = fn (string $userNickname, BirthdaySubTaskType $subTask) => "{$userNickname} - {$subTask->value}";
        foreach (BirthdaySubTaskType::cases() as $type) {
            $this->createSubtask($task, $makeName($userNickname, $type), null, TaskStatus::ToDo, null);
        }

        return $task;
    }

    private function createTask(CreateTaskDTO $taskDTO, ?int $assigneeUserId): Task
    {
        if ($taskDTO->parent_id !== null) {
            throw new Error('Cannot create nested sub-tasks');
        }

        $task = $this->taskService->createTask($taskDTO);
        if ($assigneeUserId !== null) {
            $task->assignees()->sync([$assigneeUserId]);
        }
        return $task;
    }

    private function createSubtask(
        Task $mainTask,
        string $subtaskName,
        ?int $subtaskAssigneeId,
        TaskStatus $status,
        ?Carbon $dueDate,
    ): void {
        $data = [
            'project_id' => $mainTask->project_id,
            'parent_id' => $mainTask->id,
            'status' => $status->value,
            'author_id' => $mainTask->author_id,
            'is_bug_on_prod' => false,
            'type' => TaskType::REGULAR,
            'name' => $subtaskName,
        ];
        if ($dueDate !== null) {
            $data['due_date'] = $dueDate->format('Y-m-d');
        }

        $task = $this->taskService->createTask(new CreateTaskDTO($data));

        if ($subtaskAssigneeId !== null) {
            $task->assignees()->sync([$subtaskAssigneeId]);
        }
    }

    private function extractUserNicknameFromTaskName(string $taskName): string
    {
        return trim(explode('-', $taskName)[0]);
    }
}
