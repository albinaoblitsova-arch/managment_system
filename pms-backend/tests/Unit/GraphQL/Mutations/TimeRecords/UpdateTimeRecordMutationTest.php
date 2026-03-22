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
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;
use Tests\Unit\GraphQL\Mutations\Services\TimeRecordTestService;

class UpdateTimeRecordMutationTest extends TestCase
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
        $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($timeRecord->id, 3600))->assertStatus(401);
    }

    public function testUpdateOwnTimeRecord()
    {
        $this->authenticate();
        $task = $this->taskTestService->createPublicTask();

        $createResponse = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, now(), 3600));
        $timeRecordId = $createResponse->json('data.createTimeRecord.id');

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($timeRecordId, 7200));
        $response->assertStatus(200)->assertJson(['data' => ['updateTimeRecord' => ['id' => $timeRecordId, 'time_in_seconds' => 7200]]]);
        $this->assertDatabaseHas('time_records', ['id' => $timeRecordId, 'time_in_seconds' => 7200]);
    }

    public function testCannotUpdateOtherUserTimeRecord()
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

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($publicTimeRecord->id, 9000));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertDatabaseHas('time_records', ['id' => $publicTimeRecord->id, 'time_in_seconds' => $publicTimeRecord->time_in_seconds]);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($privateTimeRecord->id, 9000));
        $this->checkFieldValidationError($response, 'input.id');
        $this->assertDatabaseHas('time_records', ['id' => $privateTimeRecord->id, 'time_in_seconds' => $privateTimeRecord->time_in_seconds]);
    }

    public function testUpdateNonExistentTimeRecord()
    {
        $this->authenticate();

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters(999, 3600));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    public function testMustHaveAccess()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);
        $project = Project::factory()->create(['space_id' => $space->id]);
        $task = Task::factory()->create(['project_id' => $project->id]);
        $today = Carbon::today();
        $timeRecord = TimeRecord::factory()->create([
            'user_id' => $user->id,
            'task_id' => $task->id,
            'date' => $today,
            'time_in_seconds' => 3600,
        ]);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($timeRecord->id, 7200));
        $this->checkFieldValidationError($response, 'input.id');
        $this->assertDatabaseHas('time_records', ['id' => $timeRecord->id, 'time_in_seconds' => 3600]);

        $project->members()->attach($user->id);
        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($timeRecord->id, 7200));
        $this->checkTimeRecordUpdated($response, $timeRecord->id, 7200, $today, $user->id);
    }

    public function testCannotUpdateTimeRecordWithMoreThan24Hours()
    {
        $this->authenticate();
        $task = $this->taskTestService->createPublicTask();

        $createResponse = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, Carbon::today(), 3600));
        $timeRecordId = $createResponse->json('data.createTimeRecord.id');

        $invalidSeconds = 24 * 60 * 60 + 1;

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($timeRecordId, $invalidSeconds));
        $this->checkFieldValidationError($response, 'input.time_in_seconds', 'The input.time in seconds field must not be greater than 86400.');
        $this->assertDatabaseHas('time_records', ['id' => $timeRecordId, 'time_in_seconds' => 3600]);
    }

    public function testCannotUpdateTimeRecordOutsideOfTimeBounds()
    {
        $user = $this->authenticate();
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
        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($tooOldTimeRecordId, 7200));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertDatabaseHas('time_records', ['id' => $tooOldTimeRecordId, 'time_in_seconds' => 3600]);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($yesterdayTimeRecordId, 7200));
        $this->checkTimeRecordUpdated($response, $yesterdayTimeRecordId, 7200, $yesterday, $user->id);
    }

    public function testProjectManagerCanUpdateRecordsBeforeYesterdayTomorrowAndForOtherUsers()
    {
        $projectManager = $this->authenticate();
        $this->setGuild($projectManager, 'Project Managers');
        $task = $this->taskTestService->createPublicTask();
        $otherUser = User::factory()->create();
        $yetAnotherUser = User::factory()->create();

        $dayBeforeYesterday = Carbon::now()->subDays(2);
        $tomorrow = Carbon::tomorrow();
        $today = Carbon::today();

        $dayBeforeYesterdayRecordId = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $dayBeforeYesterday, 3600, $otherUser->id))->json('data.createTimeRecord.id');
        $tomorrowRecordId = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $tomorrow, 3600, $otherUser->id))->json('data.createTimeRecord.id');
        $todayRecordId = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $today, 3600, $otherUser->id))->json('data.createTimeRecord.id');

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($dayBeforeYesterdayRecordId, 7200, $tomorrow));
        $this->checkTimeRecordUpdated($response, $dayBeforeYesterdayRecordId, 7200, $tomorrow, $otherUser->id);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($tomorrowRecordId, 7200, $dayBeforeYesterday));
        $this->checkTimeRecordUpdated($response, $tomorrowRecordId, 7200, $dayBeforeYesterday, $otherUser->id);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($todayRecordId, 7200, $today, $yetAnotherUser->id));
        $this->checkTimeRecordUpdated($response, $todayRecordId, 7200, $today, $yetAnotherUser->id);
    }

    public function testSupportManagerCanUpdateOwnRecordsOutsideDateBoundsButNotOthers()
    {
        $supportManager = $this->authenticate();
        $this->setGuild($supportManager, 'Support Managers');
        $task = $this->taskTestService->createPublicTask();
        $otherUser = User::factory()->create();

        $dayBeforeYesterday = Carbon::now()->subDays(2);
        $today = Carbon::today();

        $ownOldRecordId = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $dayBeforeYesterday, 3600))->json('data.createTimeRecord.id');
        $this->assertNotNull($ownOldRecordId);
        $otherUserRecord = TimeRecord::factory()->create([
            'user_id' => $otherUser->id,
            'task_id' => $task->id,
            'date' => $today,
            'time_in_seconds' => 3600,
        ]);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($ownOldRecordId, 7200, $dayBeforeYesterday));
        $this->checkTimeRecordUpdated($response, $ownOldRecordId, 7200, $dayBeforeYesterday, $supportManager->id);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($ownOldRecordId, 7200, $today, $otherUser->id));
        $this->checkTimeRecordUpdated($response, $ownOldRecordId, 7200, $today, $otherUser->id);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeUpdateTimeRecordParameters($otherUserRecord->id, 7200));
        $this->checkTimeRecordUpdated($response, $otherUserRecord->id, 7200, $today, $otherUser->id);
    }

    private function setGuild(User $user, string $guild): void
    {
        $guild = Guild::factory()->create(['name' => $guild]);
        $user->guild_id = $guild->id;
        $user->save();
    }

    private function checkTimeRecordUpdated(TestResponse $response, int|string $timeRecordId, int $expectedTimeInSeconds, Carbon $date, int $userId)
    {
        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'updateTimeRecord' => [
                        'id' => (string)$timeRecordId,
                        'user_id' => (string)$userId,
                        'date' => $date->toDateString(),
                        'time_in_seconds' => $expectedTimeInSeconds,
                    ],
                ],
            ]);

        $this->assertDatabaseHas('time_records', [
            'id' => $timeRecordId,
            'user_id' => $userId,
            'date' => $date->toDateString(),
            'time_in_seconds' => $expectedTimeInSeconds,
        ]);
    }
}
