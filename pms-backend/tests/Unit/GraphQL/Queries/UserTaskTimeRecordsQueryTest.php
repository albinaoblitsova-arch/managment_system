<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\TimeRecord;
use App\Models\User;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TimeRecordTestService;

class UserTaskTimeRecordsQueryTest extends TestCase
{
    private TimeRecordTestService $timeRecordTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->timeRecordTestService = app(TimeRecordTestService::class);
    }

    public function testMustBeAuthenticated(): void
    {
        $task = Task::factory()->create();
        $this->postJson('/graphql', $this->makeUserTaskTimeRecordsQueryParameters($task->id, null))->assertStatus(401);
    }

    public function testUserTaskTimeRecordsQuery(): void
    {
        $privateSpace = Space::factory()->create(['is_private' => true]);
        $privateProject = Project::factory()->create(['space_id' => $privateSpace->id, 'is_private' => true]);
        $task = Task::factory()->create(['project_id' => $privateProject->id]);

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $anotherTask = Task::factory()->create(['project_id' => $publicProject->id]);

        $user = $this->authenticate();
        $privateProject->members()->attach($user->id);
        TimeRecord::factory()->create(['user_id' => $user->id, 'task_id' => $task->id, 'date' => now()->subDays(4), 'time_in_seconds' => 1500]);
        TimeRecord::factory()->create(['user_id' => $user->id, 'task_id' => $task->id, 'date' => now()->subDays(2), 'time_in_seconds' => 3660]);
        TimeRecord::factory()->create(['user_id' => $user->id, 'task_id' => $task->id, 'date' => now()->subDays(2), 'time_in_seconds' => 1800]);
        TimeRecord::factory()->create(['user_id' => $user->id, 'task_id' => $task->id, 'date' => now()->subDays(2), 'time_in_seconds' => 4800]);
        TimeRecord::factory()->create(['user_id' => $user->id, 'task_id' => $task->id, 'date' => now(), 'time_in_seconds' => 2700]);

        TimeRecord::factory()->create(['user_id' => $user->id, 'task_id' => $anotherTask->id, 'date' => now()->subDay()]);

        $response = $this->postJson('/graphql', $this->makeUserTaskTimeRecordsQueryParameters($task->id, null));
        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'userTaskTimeRecords' => [
                        ['date' => now()->format('Y-m-d'), 'time_in_seconds' => 2700],
                        ['date' => now()->subDays(2)->format('Y-m-d'), 'time_in_seconds' => 3660],
                        ['date' => now()->subDays(2)->format('Y-m-d'), 'time_in_seconds' => 1800],
                        ['date' => now()->subDays(2)->format('Y-m-d'), 'time_in_seconds' => 4800],
                        ['date' => now()->subDays(4)->format('Y-m-d'), 'time_in_seconds' => 1500],
                    ],
                ],
            ]);

        $privateProject->members()->detach($user->id);
        $response = $this->postJson('/graphql', $this->makeUserTaskTimeRecordsQueryParameters($task->id, null));
        $this->checkFieldValidationError($response, 'task_id');
    }

    public function testOtherUserTaskTimeRecordsQuery(): void
    {
        $user = $this->authenticate();
        $otherUser = User::factory()->create();

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $task = Task::factory()->create(['project_id' => $publicProject->id]);

        TimeRecord::factory()->create(['user_id' => $otherUser->id, 'task_id' => $task->id, 'date' => now(), 'time_in_seconds' => 3600]);
        TimeRecord::factory()->create(['user_id' => $otherUser->id, 'task_id' => $task->id, 'date' => now()->subDay(), 'time_in_seconds' => 1800]);
        TimeRecord::factory()->create(['user_id' => $user->id, 'task_id' => $task->id, 'date' => now(), 'time_in_seconds' => 900]);

        $response = $this->postJson('/graphql', $this->makeUserTaskTimeRecordsQueryParameters($task->id, $otherUser->id));
        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'userTaskTimeRecords' => [
                        ['date' => now()->format('Y-m-d'), 'time_in_seconds' => 3600],
                        ['date' => now()->subDay()->format('Y-m-d'), 'time_in_seconds' => 1800],
                    ],
                ],
            ]);
    }

    private function makeUserTaskTimeRecordsQueryParameters(int $taskId, ?int $userId): array
    {
        $query = '
            query UserTaskTimeRecords($taskId: NumericString!, $userId: NumericString) {
                userTaskTimeRecords(task_id: $taskId, user_id: $userId) {
                    date
                    time_in_seconds
                }
            }
        ';

        return [
            'query' => $query,
            'variables' => [
                'taskId' => (string)$taskId,
                'userId' => ($userId === null) ? null : (string)$userId,
            ],
        ];
    }
}
