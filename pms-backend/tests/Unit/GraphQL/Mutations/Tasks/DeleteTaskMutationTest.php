<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\TimeRecord;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class DeleteTaskMutationTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $task = Task::factory()->create();
        $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($task->id))->assertStatus(401);
    }

    public function testDeleteTaskFromPublicProject()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
        $task = Task::factory()->create(['project_id' => $project->id]);

        $response = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($task->id));
        $response->assertStatus(200);
        $this->assertNull(Task::query()->find($task->id));
    }

    public function testCannotDeleteParentTaskWithSubtasksOrTimeRecords(): void
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
        $parentTask = Task::factory()->create(['project_id' => $project->id]);
        $childrenTask = Task::factory()->create(['project_id' => $project->id, 'parent_id' => $parentTask->id]);

        $parentTaskResponse = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($parentTask->id));
        $parentTaskResponse->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);

        $childrenTaskResponse = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($childrenTask->id));
        $childrenTaskResponse->assertStatus(200);

        TimeRecord::factory(['user_id' => $user->id, 'task_id' => $parentTask->id])->create();
        $parentTaskResponse = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($parentTask->id));
        $parentTaskResponse->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    public function testDeleteTaskFromPrivateProject()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);
        $project = Project::factory()->create(['is_private' => true, 'space_id' => $space->id]);
        $task = Task::factory()->create(['project_id' => $project->id]);

        $response = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($task->id));
        $this->checkFieldValidationError($response, 'id');
        $this->assertDatabaseHas('tasks', ['id' => $task->id]);

        $project->members()->attach($user->id);

        $response = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($task->id));
        $response->assertStatus(200)->assertJson(['data' => ['deleteTask' => true]]);
        $this->assertNull(Task::query()->find($task->id));
    }

    public function testDeleteNonExistentTask()
    {
        $this->authenticate();
        $response = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters(999));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }
}
