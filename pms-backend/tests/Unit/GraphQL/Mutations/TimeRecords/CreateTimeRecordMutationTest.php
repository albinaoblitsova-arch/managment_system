<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\TimeRecords;

use App\Models\Guild;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;
use Tests\Unit\GraphQL\Mutations\Services\TimeRecordTestService;

class CreateTimeRecordMutationTest extends TestCase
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
        $task = Task::factory()->create();
        $parameters = $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, now()->subDay());
        $this->postJson('/graphql', $parameters)->assertStatus(401);
    }

    public function testCreateTimeRecordWithInvalidTaskId()
    {
        $this->authenticate();
        $parameters = $this->timeRecordTestService->makeCreateTimeRecordParameters(999, now()->subDay());
        $response = $this->postJson('/graphql', $parameters);
        $response->assertStatus(200)->assertJsonStructure(['errors']);
    }

    public function testCreateTimeRecordForPublicTask()
    {
        $user = $this->authenticate();
        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $task = Task::factory()->create(['project_id' => $publicProject->id]);
        $yesterday = now()->subDay();
        $parameters = $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $yesterday, 5000);

        $response = $this->postJson('/graphql', $parameters);
        $this->checkTimeRecordCreated($response, $task->id, $user->id, $yesterday, 5000);
    }

    public function testCreateTimeRecordForPrivateTask()
    {
        $user = $this->authenticate();
        $privateSpace = Space::factory()->create(['is_private' => true]);
        $privateProject = Project::factory()->create(['space_id' => $privateSpace->id, 'is_private' => true]);
        $privateTask = Task::factory()->create(['project_id' => $privateProject->id]);
        $today = now();
        $parameters = $this->timeRecordTestService->makeCreateTimeRecordParameters($privateTask->id, $today, 9800);

        $response = $this->postJson('/graphql', $parameters);
        $this->checkFieldValidationError($response, 'input.task_id');

        $privateProject->members()->attach($user->id);
        $response = $this->postJson('/graphql', $parameters);
        $this->checkTimeRecordCreated($response, $privateTask->id, $user->id, $today, 9800);
    }

    public function testCannotCreateTimeRecordForMoreThan24Hours()
    {
        $this->authenticate();
        $task = $this->taskTestService->createPublicTask();
        $today = now();

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $today, 24 * 60 * 60 + 1));
        $this->checkFieldValidationError($response, 'input.time_in_seconds', 'The input.time in seconds field must not be greater than 86400.');
        $this->assertTimeRecordNotCreated($response, $task->id, $today, 24 * 60 * 60 + 1);
    }

    public function testCannotCreateTimeRecordForDayBeforeYesterday()
    {
        $this->authenticate();
        $task = $this->taskTestService->createPublicTask();
        $dayBeforeYesterday = now()->subDays(2);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $dayBeforeYesterday, 3600));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertTimeRecordNotCreated($response, $task->id, $dayBeforeYesterday, 3600);
    }

    public function testCannotCreateTimeRecordForTomorrow()
    {
        $this->authenticate();
        $task = $this->taskTestService->createPublicTask();
        $tomorrow = now()->addDay();

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $tomorrow, 3600));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertTimeRecordNotCreated($response, $task->id, $tomorrow, 3600);
    }

    public function testProjectManagerCanCreateTimeRecordForTomorrow()
    {
        $projectManager = $this->authenticate();
        $this->setGuild($projectManager, 'Project Managers');
        $task = $this->taskTestService->createPublicTask();
        $tomorrow = now()->addDay();

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $tomorrow, 8000));
        $this->checkTimeRecordCreated($response, $task->id, $projectManager->id, $tomorrow, 8000);
    }

    public function testProjectManagerCanCreateTimeRecordForDayBeforeYesterday()
    {
        $projectManager = $this->authenticate();
        $this->setGuild($projectManager, 'Project Managers');
        $task = $this->taskTestService->createPublicTask();
        $dayBeforeYesterday = now()->subDays(2);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $dayBeforeYesterday, 8000));
        $this->checkTimeRecordCreated($response, $task->id, $projectManager->id, $dayBeforeYesterday, 8000);
    }

    public function testProjectManagerCanCreateTimeRecordForOtherUser()
    {
        $projectManager = $this->authenticate();
        $this->setGuild($projectManager, 'Project Managers');
        $task = $this->taskTestService->createPublicTask();
        $otherUser = User::factory()->create();
        $today = now();

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $today, 8000, $otherUser->id));
        $this->checkTimeRecordCreated($response, $task->id, $otherUser->id, $today, 8000);
    }

    public function testCanCreateTimeRecordForTwoDaysBackInJsaProject()
    {
        $user = $this->authenticate();
        $publicSpace = Space::factory()->create(['is_private' => false]);
        $jsaProject = Project::factory()->create(['space_id' => $publicSpace->id, 'name' => 'JSA', 'is_private' => false]);
        $task = Task::factory()->create(['project_id' => $jsaProject->id]);
        $date = now()->subDays(2);

        $response = $this->postJson('/graphql', $this->timeRecordTestService->makeCreateTimeRecordParameters($task->id, $date));
        $this->checkTimeRecordCreated($response, $task->id, $user->id, $date, 3600);
    }

    private function setGuild(User $user, string $guild): void
    {
        $guild = Guild::factory()->create(['name' => $guild]);
        $user->guild_id = $guild->id;
        $user->save();
    }

    private function assertTimeRecordNotCreated(TestResponse $response, int|string $taskId, Carbon $date, int $timeInSeconds): void
    {
        $this->assertDatabaseMissing('time_records', [
            'task_id' => $taskId,
            'user_id' => auth()->id(),
            'date' => $date->toDateString(),
            'time_in_seconds' => $timeInSeconds,
        ]);
    }

    private function checkTimeRecordCreated(TestResponse $response, int|string $taskId, int $userId, Carbon $date, int $timeInSeconds): void
    {
        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'createTimeRecord' => [
                        'task_id' => (string)$taskId,
                        'user_id' => (string)$userId,
                        'date' => $date->toDateString(),
                        'time_in_seconds' => $timeInSeconds,
                    ],
                ],
            ]);

        $this->assertDatabaseHas('time_records', [
            'id' => $response->json('data.createTimeRecord.id'),
            'task_id' => $taskId,
            'user_id' => $userId,
            'date' => $date->toDateString(),
            'time_in_seconds' => $timeInSeconds,
        ]);
    }
}
