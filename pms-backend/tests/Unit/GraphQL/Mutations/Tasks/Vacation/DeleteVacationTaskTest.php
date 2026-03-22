<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks\Vacation;

use App\Enums\TaskType;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\TimeRecord;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class DeleteVacationTaskTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testCanDeleteVacationTaskWithSubtasks(): void
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        $parentTask = Task::factory()->create([
            'project_id' => $project->id,
            'type' => TaskType::VACATION,
        ]);
        $child1 = Task::factory()->create([
            'project_id' => $project->id,
            'parent_id' => $parentTask->id,
        ]);
        $child2 = Task::factory()->create([
            'project_id' => $project->id,
            'parent_id' => $parentTask->id,
        ]);

        $response = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($parentTask->id));
        $response->assertStatus(200)->assertJson(['data' => ['deleteTask' => true]]);

        $this->assertNull(Task::query()->find($parentTask->id));
        $this->assertNull(Task::query()->find($child1->id));
        $this->assertNull(Task::query()->find($child2->id));
    }

    public function testCannotDeleteVacationTaskWithTimeRecords(): void
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        $parentTask = Task::factory()->create([
            'project_id' => $project->id,
            'type' => TaskType::VACATION,
        ]);
        Task::factory()->create([
            'project_id' => $project->id,
            'parent_id' => $parentTask->id,
        ]);

        TimeRecord::factory()->create(['user_id' => $user->id, 'task_id' => $parentTask->id]);

        $response = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($parentTask->id));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);

        $this->assertNotNull(Task::query()->find($parentTask->id));
    }

    public function testCannotDeleteVacationTaskWhenSubtaskHasTimeRecords(): void
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        $parentTask = Task::factory()->create([
            'project_id' => $project->id,
            'type' => TaskType::VACATION,
        ]);
        $child = Task::factory()->create([
            'project_id' => $project->id,
            'parent_id' => $parentTask->id,
        ]);

        TimeRecord::factory()->create(['user_id' => $user->id, 'task_id' => $child->id]);

        $response = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($parentTask->id));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);

        $this->assertNotNull(Task::query()->find($parentTask->id));
        $this->assertNotNull(Task::query()->find($child->id));
    }

    public function testCannotDeleteNonVacationTaskWithSubtasks(): void
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        $parentTask = Task::factory()->create([
            'project_id' => $project->id,
            'type' => TaskType::REGULAR,
        ]);
        Task::factory()->create([
            'project_id' => $project->id,
            'parent_id' => $parentTask->id,
        ]);

        $response = $this->postJson('/graphql', $this->taskTestService->makeDeleteTaskParameters($parentTask->id));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);

        $this->assertNotNull(Task::query()->find($parentTask->id));
    }
}
