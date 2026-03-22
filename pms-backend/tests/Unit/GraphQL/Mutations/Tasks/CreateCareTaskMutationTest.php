<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use App\Enums\TaskStatus;
use App\Models\Project;
use Carbon\Carbon;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class CreateCareTaskMutationTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testUnauthorizedUserCannotCreateTask()
    {
        $careTaskData = [
            'title' => 'Test Task',
            'description' => 'This is a test task',
            'is_anonymous' => false,
        ];

        $this->postJson('/graphql', $this->taskTestService->makeCreateCareTaskParameters($careTaskData))->assertStatus(401);
    }

    public function testTaskIsCreatedSuccessfully()
    {
        $user = $this->authenticate();

        $project = Project::where('name', 'Office Troubles')->firstOrFail();

        $data = function (bool $isAnonymous): array {
            return [
                'title' => 'Test Task',
                'description' => 'This is a test task',
                'is_anonymous' => $isAnonymous,
            ];
        };

        $test = function (string $nameTask, array $careTaskData) use ($project): void {
            $response = $this->postJson('/graphql', $this->taskTestService->makeCreateCareTaskParameters($careTaskData));

            $response->assertStatus(200)->assertJson([
                'data' => [
                    'createCareTask' => true,
                ],
            ]);

            $this->assertDatabaseHas('tasks', [
                'name' => $nameTask,
                'description' => $careTaskData['description'],
                'status' => TaskStatus::Open->value,
                'project_id' => $project->id,
                'due_date' => Carbon::today(),
            ]);
        };

        $careTaskData = $data(false);
        $titleCreateTask = $careTaskData['title'];
        $nameTask = "{$user->name} - {$titleCreateTask}";
        $test($nameTask, $careTaskData);

        $careTaskData = $data(true);
        $titleCreateTask = $careTaskData['title'];
        $nameTask = "{$titleCreateTask}";
        $test($nameTask, $careTaskData);
    }
}
