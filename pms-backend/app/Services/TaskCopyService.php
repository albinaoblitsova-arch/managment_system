<?php

declare(strict_types=1);

namespace App\Services;

use App\GraphQL\Tasks\Common\TaskService;
use App\GraphQL\Tasks\CreateTask\CreateTaskDTO;
use App\Models\Comment;
use App\Models\Task;

class TaskCopyService
{
    public function __construct(private TaskService $taskService) {}

    public function copy(
        Task $originalTask,
        string $name,
        bool $copyDates,
        bool $copyCustomFields,
        bool $copyEstimate,
        bool $copyAssignees,
        bool $copyComments,
        bool $copySubtasks,
    ): Task {
        $newTask = $this->copyTask($originalTask, $originalTask->parent_id, $name, $copyDates, $copyCustomFields, $copyEstimate, $copyAssignees, $copyComments);

        if ($copySubtasks) {
            $this->copySubtasks(
                $originalTask,
                $newTask->id,
                $copyDates,
                $copyCustomFields,
                $copyEstimate,
                $copyAssignees,
                $copyComments,
            );
        }

        return $newTask;
    }

    private function copyTask(
        Task $originalTask,
        ?int $parentId,
        string $name,
        bool $copyDates,
        bool $copyCustomFields,
        bool $copyEstimate,
        bool $copyAssignees,
        bool $copyComments,
    ): Task {
        $attributes = [
            'project_id' => $originalTask->project_id,
            'parent_id' => $parentId,
            'name' => $name,
            'description' => $originalTask->description,
            'status' => $originalTask->status,
            'author_id' => auth()->id(),
            'is_bug_on_prod' => $originalTask->is_bug_on_prod,
            'type' => $originalTask->type,
        ];

        if ($copyDates) {
            $attributes['due_date'] = $originalTask->due_date;
            $attributes['start_date'] = $originalTask->start_date;
        }

        if ($copyCustomFields) {
            foreach ($originalTask->getAvailableCustomFields() as $field) {
                $attributes[$field] = $originalTask->{$field};
            }
        }

        if ($copyEstimate) {
            $attributes['estimate_in_minutes'] = $originalTask->estimate_in_minutes;
        }

        $createTaskDTO = new CreateTaskDTO($attributes);

        $newTask = $this->taskService->createTask($createTaskDTO);

        if ($copyAssignees) {
            $this->copyAssignees($originalTask, $newTask);
        }

        if ($copyComments) {
            $this->copyComments($originalTask, $newTask);
        }

        return $newTask;
    }

    private function copyAssignees(Task $originalTask, Task $newTask): void
    {
        $newTask->assignees()->attach($originalTask->assignees);
    }

    private function copyComments(Task $originalTask, Task $newTask): void
    {
        $comments = $originalTask->comments->map(function (Comment $comment) use ($newTask): array {
            return [
                'task_id' => $newTask->id,
                'author_id' => $comment->author_id,
                'text' => $comment->text,
                'datetime' => $comment->datetime,
            ];
        })->toArray();

        Comment::insert($comments);
    }

    private function copySubtasks(
        Task $originalTask,
        int $newParentTaskId,
        bool $copyDates,
        bool $copyCustomFields,
        bool $copyEstimate,
        bool $copyAssignees,
        bool $copyComments,
    ): void {
        foreach ($originalTask->children as $originalChildTask) {
            $this->copyTask(
                $originalChildTask,
                $newParentTaskId,
                $originalChildTask->name,
                $copyDates,
                $copyCustomFields,
                $copyEstimate,
                $copyAssignees,
                $copyComments
            );
        }
    }
}
