<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class CreateTaskMutationTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $project = Project::factory()->create();
        $taskData = $this->getTestTaskData($project, 'Test Task', 'This is a test task', 3600);

        $this->postJson('/graphql', $this->taskTestService->makeCreateTaskParameters($taskData, false))->assertStatus(401);
    }

    public function testCreateTaskInPublicProject()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
        $taskData = $this->getTestTaskData($project, 'Test Task', 'This is a test task', 3600);

        $response = $this->postJson('/graphql', $this->taskTestService->makeCreateTaskParameters($taskData, false));

        $response->assertStatus(200)->assertJson(['data' => ['createTask' => $taskData]]);

        $this->assertDatabaseHas('tasks', [
            'name' => $taskData['name'],
            'description' => $taskData['description'],
            'status' => TaskStatus::ToDo->value,
            'project_id' => $taskData['project_id'],
            'author_id' => (string)$user->id,
            'due_date' => $taskData['due_date'],
            'start_date' => $taskData['start_date'],
            'estimate_in_minutes' => $taskData['estimate'],
            'is_bug_on_prod' => false,
        ]);
    }

    public function testCreateTaskInPrivateProject()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);
        $project = Project::factory()->create(['is_private' => true, 'space_id' => $space->id]);
        $taskData = $this->getTestTaskData($project, 'Private Task', 'This is a private task', 7200, true);

        $response = $this->postJson('/graphql', $this->taskTestService->makeCreateTaskParameters($taskData, false));
        $this->checkFieldValidationError($response, 'input.project_id');

        $project->members()->attach($user->id);

        $response = $this->postJson('/graphql', $this->taskTestService->makeCreateTaskParameters($taskData, false));
        $response->assertStatus(200)->assertJson(['data' => ['createTask' => $taskData]]);

        $this->assertDatabaseHas('tasks', [
            'name' => $taskData['name'],
            'description' => $taskData['description'],
            'status' => TaskStatus::ToDo->value,
            'project_id' => $taskData['project_id'],
            'author_id' => (string)$user->id,
            'due_date' => $taskData['due_date'],
            'start_date' => $taskData['start_date'],
            'estimate_in_minutes' => $taskData['estimate'],
            'is_bug_on_prod' => true,
        ]);
    }

    public function testCreateTaskToCfPeopleData()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        $taskData = $this->getTestTaskData($project, 'Private Task', 'This is a private task', 7200);
        $taskData['cf_people_salesman'] = json_encode([1]);
        $taskData['cf_people_manager'] = json_encode([2]);
        $response = $this->postJson('/graphql', [
            'query' => '
                mutation createTask($input: CreateTaskInput!) {
                    createTask(input: $input) {
                        name
                    }
                }
            ',
            'variables' => [
                'input' => $taskData,
            ],
        ]);
        $response->assertJson([
            'data' => [
                'createTask' => [
                    'name' => $taskData['name'],
                ],
            ],
        ]);
        $this->assertDatabaseHas('tasks', [
            'name' => $taskData['name'],
            'description' => $taskData['description'],
            'status' => TaskStatus::ToDo->value,
            'project_id' => $taskData['project_id'],
            'author_id' => (string)$user->id,
            'due_date' => $taskData['due_date'],
            'start_date' => $taskData['start_date'],
            'estimate_in_minutes' => $taskData['estimate'],
            'cf_people_salesman' => $taskData['cf_people_salesman'],
            'cf_people_manager' => $taskData['cf_people_manager'],
        ]);
    }

    public function testParentTaskInSameProjectValidation()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
        $anotherProject = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        $parentTask = Task::factory()->create(['project_id' => $project->id]);

        $taskInProjectData = $this->getTestTaskData($project, 'Test Task', 'This is a test task', 3600);
        $taskInProjectData['parent_id'] = (string)$parentTask->id;

        $response = $this->postJson('/graphql', $this->taskTestService->makeCreateTaskParameters($taskInProjectData, false));
        $response->assertStatus(200)->assertJson(['data' => ['createTask' => $taskInProjectData]]);
        $this->assertDatabaseHas('tasks', [
            'name' => $taskInProjectData['name'],
            'description' => $taskInProjectData['description'],
            'status' => TaskStatus::ToDo->value,
            'project_id' => $taskInProjectData['project_id'],
            'author_id' => (string)$user->id,
            'due_date' => $taskInProjectData['due_date'],
            'start_date' => $taskInProjectData['start_date'],
            'estimate_in_minutes' => $taskInProjectData['estimate'],
            'parent_id' => $parentTask->id,
        ]);

        $taskInAnotherProjectData = $this->getTestTaskData($anotherProject, 'Test Task', 'This is a test task', 3600);
        $taskInAnotherProjectData['parent_id'] = (string)$parentTask->id;

        $response = $this->postJson('/graphql', $this->taskTestService->makeCreateTaskParameters($taskInAnotherProjectData, false));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
    }

    private function getTestTaskData(Project $project, string $name, string $description, int $estimate, bool $isBugOnProd = false): array
    {
        return [
            'name' => $name,
            'description' => $description,
            'status' => TaskStatus::ToDo->value,
            'project_id' => (string)$project->id,
            'due_date' => '2023-12-31',
            'start_date' => '2023-01-01',
            'estimate' => $estimate,
            'is_bug_on_prod' => $isBugOnProd,
        ];
    }
}
