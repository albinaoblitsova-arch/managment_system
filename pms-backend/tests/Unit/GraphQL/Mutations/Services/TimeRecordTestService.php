<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Services;

use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\TimeRecord;
use App\Models\User;
use Carbon\Carbon;

final class TimeRecordTestService
{
    public function makeCreateTimeRecordParameters(int|string $taskId, Carbon $date, int $timeInSeconds = 3600, ?int $userId = null): array
    {
        $input = [
            'task_id' => (string)$taskId,
            'date' => $date->toDateString(),
            'time_in_seconds' => $timeInSeconds,
        ];
        if ($userId !== null) {
            $input['user_id'] = (string)$userId;
        }

        return [
            'query' => '
                mutation createTimeRecord($input: CreateTimeRecordInput!) {
                    createTimeRecord(input: $input) {
                        id
                        task_id
                        user_id
                        date
                        time_in_seconds
                    }
                }
            ',
            'variables' => [
                'input' => $input,
            ],
        ];
    }

    public function makeUpdateTimeRecordParameters(int|string $timeRecordId, int $timeInSeconds, ?Carbon $date = null, ?int $userId = null): array
    {
        $input = [
            'id' => (string)$timeRecordId,
            'time_in_seconds' => $timeInSeconds,
        ];
        if ($date !== null) {
            $input['date'] = $date->toDateString();
        }
        if ($userId !== null) {
            $input['user_id'] = (string)$userId;
        }

        return [
            'query' => '
                mutation updateTimeRecord($input: UpdateTimeRecordInput!) {
                    updateTimeRecord(input: $input) {
                        id
                        user_id
                        date
                        time_in_seconds
                    }
                }
            ',
            'variables' => [
                'input' => $input,
            ],
        ];
    }

    public function makeDeleteTimeRecordParameters(int|string $timeRecordId): array
    {
        return [
            'query' => '
                mutation deleteTimeRecord($id: NumericString!) {
                    deleteTimeRecord(id: $id) {
                        id
                    }
                }
            ',
            'variables' => [
                'id' => (string)$timeRecordId,
            ],
        ];
    }

    public function createDailyTimeRecordsForUser(User $user, string $targetDate, ?string $otherDate = null): array
    {
        $project1 = $this->createPublicProject('Project Alpha');
        $project2 = $this->createPublicProject('Project Beta');

        $task1 = Task::factory()->create(['project_id' => $project1->id]);
        $task2 = Task::factory()->create(['project_id' => $project2->id]);

        $alphaTask1Time = 3600;
        $alphaTask2Time = 900;
        $betaTaskTime = 1800;
        $otherDateTime = 7200;

        $records = [];
        $records[] = TimeRecord::factory()->create([
            'user_id' => $user->id,
            'task_id' => $task1->id,
            'date' => $targetDate,
            'time_in_seconds' => $alphaTask1Time,
        ]);

        $records[] = TimeRecord::factory()->create([
            'user_id' => $user->id,
            'task_id' => $task2->id,
            'date' => $targetDate,
            'time_in_seconds' => $betaTaskTime,
        ]);

        $records[] = TimeRecord::factory()->create([
            'user_id' => $user->id,
            'task_id' => $task1->id,
            'date' => $targetDate,
            'time_in_seconds' => $alphaTask2Time,
        ]);

        if ($otherDate) {
            $records[] = TimeRecord::factory()->create([
                'user_id' => $user->id,
                'task_id' => $task1->id,
                'date' => $otherDate,
                'time_in_seconds' => $otherDateTime,
            ]);
        }

        return [
            'records' => $records,
            'projects' => [$project1, $project2],
            'tasks' => [$task1, $task2],
            'timeValues' => [
                'alphaTask1Time' => $alphaTask1Time,
                'alphaTask2Time' => $alphaTask2Time,
                'betaTaskTime' => $betaTaskTime,
                'otherDateTime' => $otherDateTime,
            ],
        ];
    }

    public function createTimeRecordsForUserAndProject(User $user, string $projectName, string $date, int $timeInSeconds): array
    {
        $project = $this->createPublicProject($projectName);
        $task = Task::factory()->create(['project_id' => $project->id]);

        $record = TimeRecord::factory()->create([
            'user_id' => $user->id,
            'task_id' => $task->id,
            'date' => $date,
            'time_in_seconds' => $timeInSeconds,
        ]);

        return [
            'record' => $record,
            'project' => $project,
            'task' => $task,
        ];
    }

    public function createTimeRecordForTask(User $user, Task $task, string $date, int $timeInSeconds): TimeRecord
    {
        return TimeRecord::factory()->create([
            'user_id' => $user->id,
            'task_id' => $task->id,
            'date' => $date,
            'time_in_seconds' => $timeInSeconds,
        ]);
    }

    private function createPublicProject(string $name): Project
    {
        $publicSpace = Space::factory()->create(['is_private' => false]);
        return Project::factory()->create([
            'space_id' => $publicSpace->id,
            'name' => $name,
            'is_private' => false,
        ]);
    }
}
