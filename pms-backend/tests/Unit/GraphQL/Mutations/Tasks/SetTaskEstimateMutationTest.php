<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class SetTaskEstimateMutationTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testSetTaskEstimate(): void
    {
        $this->authenticate();
        $task = $this->taskTestService->createPublicTask();

        $newEstimate = 240;
        $response = $this->postJson('/graphql', $this->makeSetTaskEstimateParameters($task->id, $newEstimate));

        $response->assertStatus(200);
        $this->assertEstimateUpdatedInResponse($response, $task->id, $newEstimate);
        $this->assertEstimateUpdatedInDatabase($task->id, $newEstimate);
    }

    public function testSetTaskEstimateValidation(): void
    {
        $this->authenticate();
        $task = $this->taskTestService->createPublicTask();

        $response = $this->postJson('/graphql', $this->makeSetTaskEstimateParameters($task->id, -10));
        $response->assertStatus(200);
        $response->assertJsonStructure(['errors']);
    }

    private function makeSetTaskEstimateParameters(int|string $taskId, int $estimate): array
    {
        return $this->taskTestService->makeSetTaskEstimateParameters($taskId, $estimate);
    }

    private function assertEstimateUpdatedInResponse(TestResponse $response, int|string $taskId, int $expectedEstimate): void
    {
        $response->assertJson([
            'data' => [
                'setTaskEstimate' => [
                    'id' => (string)$taskId,
                    'estimate' => $expectedEstimate,
                ],
            ],
        ]);
    }

    private function assertEstimateUpdatedInDatabase(int|string $taskId, int $expectedEstimate): void
    {
        $this->assertDatabaseHas('tasks', [
            'id' => $taskId,
            'estimate_in_minutes' => $expectedEstimate,
        ]);
    }
}
