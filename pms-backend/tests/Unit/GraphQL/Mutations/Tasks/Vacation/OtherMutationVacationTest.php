<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks\Vacation;

use Carbon\Carbon;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;
use Tests\Unit\GraphQL\Mutations\Services\VacationTaskTestService;

class OtherMutationVacationTest extends TestCase
{
    private TaskTestService $taskTestService;
    private VacationTaskTestService $vacationTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
        $this->vacationTestService = app(VacationTaskTestService::class);
    }

    public function testCannotUseRegularTaskMutationsForVacationTasks(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $this->vacationTestService->createVacationsProject();

        $startDate = new Carbon('2025-06-08');
        $endDate = new Carbon('2025-06-10');
        $parameters = $this->taskTestService->makeCreateVacationTaskParameters(null, $startDate, $endDate, 'OPEN', null);
        $response = $this->postJson('/graphql', $parameters);
        $taskId = $response->assertStatus(200)->json()['data']['createVacationTaskMutation']['id'];

        $this->checkUnauthorized($this->taskTestService->makeUpdateTaskParameters($taskId, ['name' => 'new name']));
        $this->checkUnauthorized($this->taskTestService->makeSetTaskAssigneesParameters($taskId, [$user->id]));
        $this->checkUnauthorized($this->taskTestService->makeSetTaskEstimateParameters($taskId, 1200));
        $this->checkUnauthorized($this->taskTestService->makeSetTaskInitialEstimateParameters($taskId, '1600'));
    }

    public function testCannotUseVacationMutationsForRegularTasks(): void
    {
        $task = $this->taskTestService->createPublicTask();
        $this->authenticate();

        $this->checkUnauthorized($this->taskTestService->makeUpdateVacationTaskParameters($task->id, 'Cannot.', null, null, null));
    }

    private function checkUnauthorized(array $parameters): void
    {
        $errors = ['errors' => [['message' => 'Unauthorized.']]];
        $this->postJson('/graphql', $parameters)->assertStatus(200)->assertJson($errors);
    }
}
