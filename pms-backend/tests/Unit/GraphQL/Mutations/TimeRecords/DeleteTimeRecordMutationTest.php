<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\TimeRecords;

use App\Models\Guild;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\TimeRecord;
use App\Models\User;
use Carbon\Carbon;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;
use Tests\Unit\GraphQL\Mutations\Services\TimeRecordTestService;

class DeleteTimeRecordMutationTest extends TestCase
{
    private TaskTestService $taskTestService;
    private TimeRecordTestService $timeRecordTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
        $this->timeRecordTestService = app(TimeRecordTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $timeRecord = TimeRecord::factory()->create();
        $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($timeRecord->id))->assertStatus(401);
    }

    public function testDeleteOwnTimeRecord()
    {
        $this->authenticate();
        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $task = Task::factory()->create(['project_id' => $publicProject->id]);

        $createResponse = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, now(), 3600));
        $timeRecordId = $createResponse->json('data.createTimeRecord.id');

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($timeRecordId));
        $response->assertStatus(200)->assertJson(['data' => ['deleteTimeRecord' => ['id' => $timeRecordId]]]);
        $this->assertDatabaseMissing('time_records', ['id' => $timeRecordId]);
    }

    public function testCannotDeleteOtherUserTimeRecord()
    {
        $this->authenticate();
        $otherUser = User::factory()->create();

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $publicTask = Task::factory()->create(['project_id' => $publicProject->id]);
        $publicTimeRecord = TimeRecord::factory()->create(['user_id' => $otherUser->id, 'task_id' => $publicTask->id]);

        $privateSpace = Space::factory()->create(['is_private' => true]);
        $privateProject = Project::factory()->create(['space_id' => $privateSpace->id, 'is_private' => true]);
        $privateTask = Task::factory()->create(['project_id' => $privateProject->id]);
        $privateTimeRecord = TimeRecord::factory()->create(['user_id' => $otherUser->id, 'task_id' => $privateTask->id]);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($publicTimeRecord->id));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertDatabaseHas('time_records', ['id' => $publicTimeRecord->id]);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($privateTimeRecord->id));
        $this->checkFieldValidationError($response, 'id');
        $this->assertDatabaseHas('time_records', ['id' => $privateTimeRecord->id]);
    }

    public function testMustHaveAccess()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);
        $project = Project::factory()->create(['space_id' => $space->id]);
        $task = Task::factory()->create(['project_id' => $project->id]);
        $timeRecord = TimeRecord::factory()->create(['user_id' => $user->id, 'task_id' => $task->id, 'date' => Carbon::today()]);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($timeRecord->id));
        $this->checkFieldValidationError($response, 'id');
        $this->assertDatabaseHas('time_records', ['id' => $timeRecord->id]);

        $project->members()->attach($user->id);
        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($timeRecord->id));
        $response->assertStatus(200)->assertJson(['data' => ['deleteTimeRecord' => ['id' => (string)$timeRecord->id]]]);
        $this->assertDatabaseMissing('time_records', ['id' => $timeRecord->id]);
    }

    public function testDeleteNonExistentTimeRecord()
    {
        $this->authenticate();

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters(999));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    public function testCannotUpdateTimeRecordOutsideOfTimeBounds()
    {
        $this->authenticate();
        $task = $this->taskTestService->createPublicTask();

        $dayBeforeYesterday = Carbon::now()->subDays(2);
        $yesterday = Carbon::yesterday();
        $today = Carbon::today();

        Carbon::setTestNow($dayBeforeYesterday);
        $createResponse = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $dayBeforeYesterday, 3600));
        $tooOldTimeRecordId = $createResponse->json('data.createTimeRecord.id');

        Carbon::setTestNow($yesterday);
        $createResponse = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $yesterday, 3600));
        $yesterdayTimeRecordId = $createResponse->json('data.createTimeRecord.id');

        Carbon::setTestNow($today);
        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($tooOldTimeRecordId));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertDatabaseHas('time_records', ['id' => $tooOldTimeRecordId, 'time_in_seconds' => 3600]);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($yesterdayTimeRecordId));
        $response->assertStatus(200)->assertJson(['data' => ['deleteTimeRecord' => ['id' => (string)$yesterdayTimeRecordId]]]);
        $this->assertDatabaseMissing('time_records', ['id' => $yesterdayTimeRecordId]);
    }

    public function testProjectManagerCanDeleteRecordsBeforeYesterdayTomorrowAndForOtherUsers()
    {
        $projectManager = $this->authenticate();
        $this->setGuild($projectManager, 'Project Managers');
        $task = $this->taskTestService->createPublicTask();
        $otherUser = User::factory()->create();

        $dayBeforeYesterday = Carbon::now()->subDays(2);
        $tomorrow = Carbon::tomorrow();
        $today = Carbon::today();

        $dayBeforeYesterdayRecordId = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $dayBeforeYesterday, 3600, $otherUser->id))->json('data.createTimeRecord.id');
        $tomorrowRecordId = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $tomorrow, 3600, $otherUser->id))->json('data.createTimeRecord.id');
        $todayRecordId = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $today, 3600, $otherUser->id))->json('data.createTimeRecord.id');

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($dayBeforeYesterdayRecordId));
        $response->assertStatus(200)->assertJson(['data' => ['deleteTimeRecord' => ['id' => (string)$dayBeforeYesterdayRecordId]]]);
        $this->assertDatabaseMissing('time_records', ['id' => $dayBeforeYesterdayRecordId]);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($tomorrowRecordId));
        $response->assertStatus(200)->assertJson(['data' => ['deleteTimeRecord' => ['id' => (string)$tomorrowRecordId]]]);
        $this->assertDatabaseMissing('time_records', ['id' => $tomorrowRecordId]);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeDeleteTimeRecordParameters($todayRecordId));
        $response->assertStatus(200)->assertJson(['data' => ['deleteTimeRecord' => ['id' => (string)$todayRecordId]]]);
        $this->assertDatabaseMissing('time_records', ['id' => $todayRecordId]);
    }

    private function setGuild(User $user, string $guild): void
    {
        $guild = Guild::factory()->create(['name' => $guild]);
        $user->guild_id = $guild->id;
        $user->save();
    }
}
