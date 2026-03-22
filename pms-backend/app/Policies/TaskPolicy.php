<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\TaskSpecialActionPermission;
use App\Enums\TaskType;
use App\GraphQL\Tasks\Common\TaskService;
use App\GraphQL\Tasks\UpdateTask\UpdateTaskDTO;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

class TaskPolicy
{
    public function view(User $user, Task $task): bool
    {
        return Gate::forUser($user)->allows('view', $task->project);
    }

    public function create(User $user, Project $project): bool
    {
        return Gate::forUser($user)->allows('view', $project);
    }

    public function setEstimate(User $user, Task $task): bool
    {
        return $task->type !== TaskType::VACATION && Gate::forUser($user)->allows('view', $task);
    }

    public function setInitialEstimate(User $user, Task $task): bool
    {
        return $task->type !== TaskType::VACATION && Gate::forUser($user)->allows('view', $task);
    }

    public function updateViaVacationUpdate(User $user, Task $task, UpdateTaskDTO $dto): bool
    {
        $result = $task->type === TaskType::VACATION && Gate::forUser($user)->allows('view', $task);

        $valuePermissionPairList = [
            [$dto->status, TaskSpecialActionPermission::CAN_CHANGE_STATUS],
            [$dto->start_date, TaskSpecialActionPermission::CAN_CHANGE_START_DATE],
            [$dto->due_date, TaskSpecialActionPermission::CAN_CHANGE_DUE_DATE],
        ];
        $specialPermissions = app(TaskService::class)->getSpecialActionPermissions($task->type, $task->status);
        foreach ($valuePermissionPairList as [$value, $permission]) {
            if ($value !== null && !in_array($permission, $specialPermissions, true)) {
                $result = false;
            }
        }
        return $result;
    }

    public function updateViaCommonUpdate(User $user, Task $task, ?Project $newProject): bool
    {
        $hasAccessToTask = Gate::forUser($user)->allows('view', $task);
        if ($newProject !== null) {
            $hasAccessToNewProject = Gate::forUser($user)->allows('view', $newProject);
            return $hasAccessToTask && $hasAccessToNewProject;
        }
        return $task->type !== TaskType::VACATION && $hasAccessToTask;
    }

    public function delete(User $user, Task $task): bool
    {
        if (!Gate::forUser($user)->allows('view', $task)) {
            return false;
        }

        if ($task->timeRecords()->exists()) {
            return false;
        }

        if ($task->children()->exists()) {
            if ($task->type !== TaskType::VACATION) {
                return false;
            }

            $childrenHaveTimeRecords = $task->children()
                ->whereHas('timeRecords')
                ->exists();

            if ($childrenHaveTimeRecords) {
                return false;
            }
        }

        return true;
    }

    /** @param list<User> $assignees */
    public function setAssignees(User $user, Task $task, array $assignees): bool
    {
        $userHasAccessToTask = Gate::forUser($user)->allows('view', $task);
        $allAssigneesHaveAccessToTask = true;
        if ($userHasAccessToTask) {
            $task->project->load('members');
            $task->project->space->load('members');
            foreach ($assignees as $assignee) {
                if (!Gate::forUser($assignee)->allows('view', $task)) {
                    $allAssigneesHaveAccessToTask = false;
                    break;
                }
            }
        }
        return $task->type !== TaskType::VACATION && $userHasAccessToTask && $allAssigneesHaveAccessToTask;
    }

    public function setParentTask(User $user, ?Task $task, ?Task $newParentTask, ?Project $newProject): bool
    {
        $hasAccessToTask = $task === null || Gate::forUser($user)->allows('view', $task);
        $hasAccessToParentTask = $newParentTask === null || Gate::forUser($user)->allows('view', $newParentTask);
        $hasAccessToProject = $newProject === null || Gate::forUser($user)->allows('view', $newProject);

        if (!$hasAccessToTask || !$hasAccessToParentTask || !$hasAccessToProject) {
            return false;
        }
        return $newParentTask === null || $newParentTask->project_id === ($newProject->id ?? $task->project_id);
    }
}
