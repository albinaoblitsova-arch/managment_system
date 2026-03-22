<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use App\Enums\BirthdaySubTaskType;
use App\Enums\SpecialTaskType;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\User;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class CreateSpecialTaskMutationTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testCreateBirthdayTask(): void
    {
        $user = $this->authenticate();

        $project = $this->createPublicProject();

        [$taskData, $parentTask] = $this->createSpecialTaskAndAssert(
            project: $project,
            name: 'Obhv - birthdays',
            description: 'birthdays',
            specialTaskType: SpecialTaskType::BIRTHDAYS,
            user: $user,
        );

        $birthdayNickname = $this->extractNicknameFromName($taskData['name']);

        $this->assertBirthdaySubtaskExists($birthdayNickname, BirthdaySubTaskType::CREATE_AVATAR->value, $taskData, $parentTask, $user);
        $this->assertBirthdaySubtaskExists($birthdayNickname, BirthdaySubTaskType::ORDER_FOOD->value, $taskData, $parentTask, $user);
        $this->assertBirthdaySubtaskExists($birthdayNickname, BirthdaySubTaskType::ORGANIZE_CONGRATULATION->value, $taskData, $parentTask, $user);

        $this->assertNestedCreationForbidden(
            taskData: $taskData,
            specialTaskType: SpecialTaskType::BIRTHDAYS,
            parentTask: $parentTask,
        );
    }

    private function getTestTaskData(Project $project, string $name, string $description = ''): array
    {
        return [
            'name' => $name,
            'description' => $description,
            'status' => TaskStatus::ToDo->value,
            'project_id' => (string)$project->id,
            'due_date' => '2025-03-07',
            'start_date' => '2025-03-21',
        ];
    }

    private function checkVacationSubtask(string $vacationNickname, string $subtaskType, array $taskData, Task $parentTask, User $user, int $assigneeUserId): void
    {
        $taskName = "{$vacationNickname} - Vacation: {$subtaskType}";
        $this->assertDatabaseHas('tasks', [
            'name' => $taskName,
            'project_id' => $taskData['project_id'],
            'parent_id' => $parentTask->id,
            'status' => TaskStatus::Open->value,
            'author_id' => (string)$user->id,
        ]);

        $task = Task::query()->where('name', $taskName)->firstOrFail();
        $this->assertDatabaseHas('task_assignees', [
            'task_id' => $task->id,
            'user_id' => $assigneeUserId,
        ]);
    }

    private function assertBirthdaySubtaskExists(string $birthdayNickname, string $subtaskType, array $taskData, $parentTask, $user): void
    {
        $taskName = $birthdayNickname . ' - ' . $subtaskType;

        $this->assertDatabaseHas('tasks', [
            'name' => $taskName,
            'project_id' => $taskData['project_id'],
            'parent_id' => $parentTask->id,
            'status' => TaskStatus::ToDo->value,
            'author_id' => (string)$user->id,
        ]);
    }

    private function createPublicProject(): Project
    {
        $space = Space::factory()->create(['is_private' => false]);
        return Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
    }

    private function createSpecialTaskAndAssert(Project $project, string $name, string $description, SpecialTaskType $specialTaskType, User $user): array
    {
        $taskData = $this->getTestTaskData($project, $name, $description);

        $response = $this->postJson('/graphql', $this->taskTestService->makeCreateSpecialTaskParameters(taskData: $taskData, specialTaskType: $specialTaskType));

        $response->assertStatus(200)->assertJson(['data' => ['createSpecialTaskMutation' => $taskData]]);

        $this->assertDatabaseHas('tasks', [
            'name' => $taskData['name'],
            'status' => TaskStatus::ToDo->value,
            'project_id' => $taskData['project_id'],
            'author_id' => (string)$user->id,
        ]);

        $parentTask = Task::where('name', $taskData['name'])->first();

        return [$taskData, $parentTask];
    }

    private function assertNestedCreationForbidden(array $taskData, SpecialTaskType $specialTaskType, Task $parentTask): void
    {
        $tasks = Task::where('parent_id', $parentTask->id)->get();
        $taskData['parent_id'] = (string)$tasks->first()->id;

        $response = $this->postJson('/graphql', $this->taskTestService->makeCreateSpecialTaskParameters(taskData: $taskData, specialTaskType: $specialTaskType));
        $response->assertStatus(200)
            ->assertJson([
                'errors' => [
                    [
                        'message' => 'Cannot create nested sub-tasks',
                    ],
                ],
            ]);
    }

    private function extractNicknameFromName(string $taskName): string
    {
        return trim(explode('-', $taskName)[0]);
    }
}
