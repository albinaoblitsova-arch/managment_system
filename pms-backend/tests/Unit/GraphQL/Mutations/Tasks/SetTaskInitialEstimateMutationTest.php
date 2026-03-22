<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class SetTaskInitialEstimateMutationTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testSetTaskInitialEstimate(): void
    {
        $this->authenticate();
        $task = $this->taskTestService->createPublicTask();

        $newInitialEstimate = '4.5';
        $response = $this->postJson('/graphql', $this->makeSetTaskInitialEstimateParameters($task->id, $newInitialEstimate));

        $response->assertStatus(200);
        $this->assertInitialEstimateUpdatedInResponse($response, $task->id, $newInitialEstimate);
        $this->assertInitialEstimateUpdatedInDatabase($task->id, $newInitialEstimate);
    }

    public function testSetTaskInitialEstimateWithNullValue(): void
    {
        $this->authenticate();
        $task = $this->taskTestService->createPublicTask();

        $response = $this->postJson('/graphql', $this->makeSetTaskInitialEstimateParameters($task->id, null));
        $response->assertStatus(200);
        $this->assertInitialEstimateUpdatedInDatabase($task->id, null);
    }

    private function makeSetTaskInitialEstimateParameters(int|string $taskId, ?string $initialEstimate): array
    {
        return $this->taskTestService->makeSetTaskInitialEstimateParameters($taskId, $initialEstimate);
    }

    private function assertInitialEstimateUpdatedInResponse(TestResponse $response, int|string $taskId, ?string $expectedInitialEstimate): void
    {
        $responseData = $response->json();

        $this->assertEquals((string)$taskId, $responseData['data']['setTaskInitialEstimate']['id']);

        $customFields = $responseData['data']['setTaskInitialEstimate']['customFields'];
        $initialEstimateField = collect($customFields)->firstWhere('name', 'cf_number_initial_estimate');

        if ($expectedInitialEstimate === null) {
            $this->assertNull($initialEstimateField);
        } else {
            $this->assertNotNull($initialEstimateField);
            $this->assertEquals($expectedInitialEstimate, $initialEstimateField['value']);
            $this->assertEquals('Number', $initialEstimateField['type']);
        }
    }

    private function assertInitialEstimateUpdatedInDatabase(int|string $taskId, ?string $expectedInitialEstimate): void
    {
        $this->assertDatabaseHas('tasks', [
            'id' => $taskId,
            'cf_number_initial_estimate' => $expectedInitialEstimate,
        ]);
    }
}
