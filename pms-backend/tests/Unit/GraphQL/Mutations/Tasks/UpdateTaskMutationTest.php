<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class UpdateTaskMutationTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: null);

        $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters(999, $updatedTaskData))->assertStatus(401);
    }

    public function testUpdateTaskInPublicProject()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
        $taskId = $this->createTask($project, isBugOnProd: false);

        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: null, isBugOnProd: true);

        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));

        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $taskId, $updatedTaskData);
        $this->assertTaskUpdatedInDatabase($taskId, $updatedTaskData, $project->id, $user->id);
    }

    public function testUpdateTaskInPrivateProject()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => true, 'space_id' => $space->id]);
        $project->members()->attach($user->id);
        $taskId = $this->createTask($project);

        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: null, isBugOnProd: true);

        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $taskId, $updatedTaskData);
        $this->assertTaskUpdatedInDatabase($taskId, $updatedTaskData, $project->id, $user->id);

        $project->members()->detach($user->id);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $this->checkFieldValidationError($response, 'id');
    }

    public function testUpdateProjectIdForTaskInPublicProject()
    {
        $user = $this->authenticate();
        $publicSpace = Space::factory()->create(['is_private' => false]);
        $originalProject = Project::factory()->create(['is_private' => false, 'space_id' => $publicSpace->id]);
        $taskId = $this->createTask($originalProject, isBugOnProd: true);

        $newPublicProject = Project::factory()->create(['is_private' => false, 'space_id' => $publicSpace->id]);
        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: $newPublicProject->id);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $taskId, $updatedTaskData, $newPublicProject->id);
        $this->assertTaskUpdatedInDatabase($taskId, $updatedTaskData, $newPublicProject->id, $user->id, isBugOnProd: true);

        $newPrivateProject = Project::factory()->create(['is_private' => true, 'space_id' => $publicSpace->id]);
        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: $newPrivateProject->id);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $this->checkFieldValidationError($response, 'input.project_id');

        $newPrivateProject->members()->attach($user->id);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $taskId, $updatedTaskData, $newPrivateProject->id);
        $this->assertTaskUpdatedInDatabase($taskId, $updatedTaskData, $newPrivateProject->id, $user->id, true);
    }

    public function testUpdateCfPeopleToTask()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
        $taskId = $this->createTask($project, isBugOnProd: false);

        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: null);
        $updatedTaskData['cf_people_salesman'] = json_encode([1]);
        $updatedTaskData['cf_people_manager'] = json_encode([2]);

        $response = $this->postJson('/graphql', [
            'query' => '
                mutation updateTask($id: NumericString!, $input: UpdateTaskInput!) {
                    updateTask(id: $id, input: $input) {
                        id
                    }
                }
            ',
            'variables' => [
                'id' => $taskId,
                'input' => $updatedTaskData,
            ],
        ]);
        $response->assertStatus(200);
        $response->assertJson([
            'data' => [
                'updateTask' => [
                    'id' => $taskId,
                ],
            ],
        ]);

        $this->assertTaskUpdatedInDatabase($taskId, $updatedTaskData, $project->id, $user->id, isBugOnProd: false);
    }

    public function testUpdateProjectIdForTaskInPrivateProject()
    {
        $user = $this->authenticate();
        $publicSpace = Space::factory()->create(['is_private' => false]);
        $originalProject = Project::factory()->create(['is_private' => true, 'space_id' => $publicSpace->id]);
        $originalProject->members()->attach($user->id);
        $taskId = $this->createTask($originalProject);

        $privateProject = Project::factory()->create(['is_private' => true, 'space_id' => $publicSpace->id]);
        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: $privateProject->id, isBugOnProd: false);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $this->checkFieldValidationError($response, 'input.project_id');

        $privateProject->members()->attach($user->id);

        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $taskId, $updatedTaskData, $privateProject->id);
        $this->assertTaskUpdatedInDatabase($taskId, $updatedTaskData, $privateProject->id, $user->id);

        $publicProject = Project::factory()->create(['is_private' => false, 'space_id' => $publicSpace->id]);
        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: $publicProject->id, isBugOnProd: false);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $taskId, $updatedTaskData, $publicProject->id);
        $this->assertTaskUpdatedInDatabase($taskId, $updatedTaskData, $publicProject->id, $user->id);
    }

    public function testUpdateTaskInPrivateSpace()
    {
        $user = $this->authenticate();
        $privateSpace = Space::factory()->create(['is_private' => true]);
        $publicSpaceProject = Project::factory()->create(['is_private' => false, 'space_id' => $privateSpace->id]);
        $anotherPublicSpaceProject = Project::factory()->create(['is_private' => false, 'space_id' => $privateSpace->id]);

        $publicSpaceProject->members()->attach($user->id);
        $taskId = $this->createTask($publicSpaceProject, true);
        $publicSpaceProject->members()->detach($user->id);

        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: null, isBugOnProd: false);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $this->checkFieldValidationError($response, 'id');

        $anotherPublicSpaceProject->members()->attach($user->id);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $this->checkFieldValidationError($response, 'id');

        $publicSpaceProject->members()->attach($user->id);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($taskId, $updatedTaskData));
        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $taskId, $updatedTaskData);
        $this->assertTaskUpdatedInDatabase($taskId, $updatedTaskData, $publicSpaceProject->id, $user->id);
    }

    public function testUpdateTaskUpdatesChildrenProjectIds()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $originalProject = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
        $newProject = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        $parentTaskId = $this->createTask($originalProject, isBugOnProd: false);
        $newProjectParentTaskId = $this->createTask($newProject);

        $makeChildTask = function (int $idx) use ($originalProject, $parentTaskId): string {
            $childTaskData = [
                'name' => "Child Task {$idx}",
                'description' => "Child task {$idx}",
                'status' => TaskStatus::ToDo->value,
                'project_id' => (string)$originalProject->id,
                'parent_id' => $parentTaskId,
                'is_bug_on_prod' => false,
            ];
            $response = $this->postJson('/graphql', $this->taskTestService->makeCreateTaskParameters($childTaskData, true));
            return $response->json('data.createTask.id');
        };

        $childTask1Id = $makeChildTask(1);
        $childTask2Id = $makeChildTask(2);
        $updatedChildTask1Id = $makeChildTask(3);
        $updatedChildTask2Id = $makeChildTask(4);

        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: $newProject->id);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($parentTaskId, $updatedTaskData));
        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $parentTaskId, $updatedTaskData, $newProject->id);
        $this->assertTaskUpdatedInDatabase($parentTaskId, $updatedTaskData, $newProject->id, $user->id, false);
        $this->assertDatabaseHas('tasks', ['id' => $childTask1Id, 'project_id' => $newProject->id]);
        $this->assertDatabaseHas('tasks', ['id' => $childTask2Id, 'project_id' => $newProject->id]);

        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: $originalProject->id);
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($updatedChildTask1Id, $updatedTaskData));
        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $updatedChildTask1Id, $updatedTaskData, $originalProject->id);
        $this->assertTaskUpdatedInDatabase($updatedChildTask1Id, $updatedTaskData, $originalProject->id, $user->id, false);
        $this->assertDatabaseHas('tasks', ['id' => $updatedChildTask1Id, 'project_id' => $originalProject->id, 'parent_id' => null]);

        $updatedTaskData = $this->makeUpdateTaskData(newProjectId: $newProject->id);
        $updatedTaskData['parent_id'] = $newProjectParentTaskId;

        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($updatedChildTask2Id, $updatedTaskData));
        $response->assertStatus(200);
        $this->assertDatabaseHas('tasks', [
            'id' => $updatedChildTask2Id,
            'project_id' => $newProject->id,
            'parent_id' => $newProjectParentTaskId,
        ]);
    }

    public function testClosedChildrenTaskWhenClosingMainTask()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        $parentTaskId = $this->createTask($project);

        $makeChildTask = function (int $idx) use ($project, $parentTaskId): string {
            $childTaskData = [
                'name' => "Child Task {$idx}",
                'description' => "Child task {$idx}",
                'status' => TaskStatus::ToDo->value,
                'project_id' => (string)$project->id,
                'parent_id' => $parentTaskId,
                'is_bug_on_prod' => false,
            ];
            $response = $this->postJson('/graphql', $this->taskTestService->makeCreateTaskParameters($childTaskData, true));
            return $response->json('data.createTask.id');
        };

        $childTask1Id = $makeChildTask(1);
        $childTask2Id = $makeChildTask(2);

        $updatedTaskData = [
            'status' => TaskStatus::InProgress,
        ];

        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($parentTaskId, $updatedTaskData));
        $response->assertStatus(200);

        $this->assertTaskUpdatedInResponse($response, $parentTaskId, $updatedTaskData);
        $this->assertDatabaseHas('tasks', ['id' => $childTask1Id, 'status' => TaskStatus::ToDo->value]);
        $this->assertDatabaseHas('tasks', ['id' => $childTask2Id, 'status' => TaskStatus::ToDo->value]);

        $updatedTaskData = [
            'status' => TaskStatus::Closed,
        ];
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($parentTaskId, $updatedTaskData, true));
        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $parentTaskId, $updatedTaskData);
        $this->assertDatabaseHas('tasks', ['id' => $childTask1Id, 'status' => TaskStatus::Closed->value]);
        $this->assertDatabaseHas('tasks', ['id' => $childTask2Id, 'status' => TaskStatus::Closed->value]);
    }

    public function testParentTaskInSameProjectValidation()
    {
        $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
        $anotherProject = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        $task = Task::factory()->create(['project_id' => $project->id]);
        $parentTask = Task::factory()->create(['project_id' => $project->id]);
        $parentTaskInAnotherProject = Task::factory()->create(['project_id' => $anotherProject->id]);

        $successfullyUpdatedTaskData = [
            'parent_id' => (string)$parentTask->id,
        ];

        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($task->id, $successfullyUpdatedTaskData));
        $response->assertStatus(200);
        $this->assertTaskUpdatedInResponse($response, $task->id, $successfullyUpdatedTaskData);
        $unsuccessfullyUpdatedTaskData = [
            'parent_id' => (string)$parentTaskInAnotherProject->id,
        ];
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateTaskParameters($task->id, $unsuccessfullyUpdatedTaskData));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
    }

    private function createTask(Project $project, bool $isBugOnProd = false): string
    {
        $createdTaskData = [
            'name' => 'Test Task',
            'description' => 'This is a test task',
            'status' => TaskStatus::ToDo->value,
            'project_id' => (string)$project->id,
            'due_date' => '2023-12-31',
            'start_date' => '2023-01-01',
            'estimate' => 3600,
            'is_bug_on_prod' => $isBugOnProd,
        ];

        $response = $this->postJson('/graphql', $this->taskTestService->makeCreateTaskParameters($createdTaskData, true));
        return $response->json('data.createTask.id');
    }

    private function makeUpdateTaskData(?int $newProjectId, ?bool $isBugOnProd = null): array
    {
        $updatedTaskData = [
            'name' => 'Updated Task Name',
            'description' => 'Updated task description',
            'status' => TaskStatus::InProgress,
            'due_date' => now()->addDays(7)->toDateString(),
            'start_date' => now()->addDay()->toDateString(),
            'estimate' => 9000,
        ];

        if ($newProjectId !== null) {
            $updatedTaskData['project_id'] = (string)$newProjectId;
        }
        if ($isBugOnProd !== null) {
            $updatedTaskData['is_bug_on_prod'] = $isBugOnProd;
        }

        return $updatedTaskData;
    }

    private function assertTaskUpdatedInResponse(TestResponse $response, int|string $taskId, array $updatedTaskData, ?int $newProjectId = null): void
    {
        $expectedData = array_merge(['id' => (string)$taskId], $updatedTaskData);
        if (isset($expectedData['status'])) {
            $expectedData['status'] = $expectedData['status']->value;
        }
        if ($newProjectId !== null) {
            $expectedData['project_id'] = (string)$newProjectId;
        }
        $response->assertJson(['data' => ['updateTask' => $expectedData]]);
    }

    private function assertTaskUpdatedInDatabase(
        string $taskId,
        array $updatedTaskData,
        int $projectId,
        int $userId,
        ?bool $isBugOnProd = null
    ): void {
        $this->assertDatabaseHas('tasks', [
            'id' => $taskId,
            'name' => $updatedTaskData['name'],
            'description' => $updatedTaskData['description'],
            'status' => $updatedTaskData['status']->value,
            'project_id' => $projectId,
            'author_id' => $userId,
            'due_date' => $updatedTaskData['due_date'],
            'start_date' => $updatedTaskData['start_date'],
            'estimate_in_minutes' => $updatedTaskData['estimate'],
            'is_bug_on_prod' => $updatedTaskData['is_bug_on_prod'] ?? $isBugOnProd,
        ]);
    }
}
