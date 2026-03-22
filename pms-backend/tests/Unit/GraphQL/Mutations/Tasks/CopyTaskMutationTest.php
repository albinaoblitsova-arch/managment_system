<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use App\Enums\CustomFields\CfDropdownOrigin;
use App\Enums\CustomFields\CfDropdownScope;
use App\Enums\CustomFields\CfDropdownTaskType;
use App\Enums\TaskStatus;
use App\Models\Comment;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Sequence;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class CopyTaskMutationTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testCopyTaskWithAllOptions(): void
    {
        $this->authenticate();
        $task = $this->createTask();

        $this->assertCopiedTaskData($task, true, true, true, true, true, true);
    }

    public function testCopyTaskWithoutDates(): void
    {
        $this->authenticate();
        $task = $this->createTask();

        $this->assertCopiedTaskData($task, false, true, true, true, true, true);
    }

    public function testCopyTaskWithoutCustomFields(): void
    {
        $this->authenticate();
        $task = $this->createTask();

        $this->assertCopiedTaskData($task, true, false, true, true, true, true);
    }

    public function testCopyTaskWithoutEstimate(): void
    {
        $this->authenticate();
        $task = $this->createTask();

        $this->assertCopiedTaskData($task, true, true, false, true, true, true);
    }

    public function testCopyTaskWithoutAssignees(): void
    {
        $this->authenticate();
        $task = $this->createTask();

        $this->assertCopiedTaskData($task, true, true, true, false, true, true);
    }

    public function testCopyTaskWithoutComments(): void
    {
        $this->authenticate();
        $task = $this->createTask();

        $this->assertCopiedTaskData($task, true, true, true, true, false, true);
    }

    public function testCopyTaskWithoutSubtasks(): void
    {
        $this->authenticate();
        $task = $this->createTask();

        $this->assertCopiedTaskData($task, true, true, true, true, true, false);
    }

    public function testCopiedNestedTaskKeepsParent(): void
    {
        $this->authenticate();
        $parentTask = $this->createTask();
        $childTask = $parentTask->children()->first();
        $originalParentId = $childTask->parent_id;

        $response = $this->copyTask([
            'task_id' => (string)$childTask->id,
            'new_name' => 'copied nested task',
            'copy_dates' => false,
            'copy_custom_fields' => false,
            'copy_estimate' => false,
            'copy_assignees' => false,
            'copy_comments' => false,
            'copy_subtasks' => false,
        ]);

        $response->assertStatus(200);
        $this->assertArrayNotHasKey('errors', $response->json());
        $this->assertDatabaseHas('tasks', [
            'name' => 'copied nested task',
            'parent_id' => $originalParentId,
        ]);
    }

    private function createTask(): Task
    {
        $space = Space::factory()->create(['is_private' => false, 'name' => 'Projects']);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);

        return Task::factory()
            ->has(User::factory()->count(2), 'assignees')
            ->has(
                Comment::factory()
                    ->state(new Sequence(
                        ['text' => 'parent task comment 1', 'datetime' => '2025-01-01 00:00:00'],
                        ['text' => 'parent task comment 2', 'datetime' => '2025-01-01 00:00:01'],
                        ['text' => 'parent task comment 3', 'datetime' => '2025-01-01 00:00:02'],
                        ['text' => 'parent task comment 4', 'datetime' => '2025-01-01 00:00:03'],
                        ['text' => 'parent task comment 5', 'datetime' => '2025-01-01 00:00:04'],
                    ))
                    ->count(5),
                'comments'
            )
            ->has(
                Task::factory()
                    ->state(new Sequence(
                        [
                            'project_id' => $project->id,
                            'name' => 'A',
                            'description' => 'A',
                            'status' => TaskStatus::ToDo->value,
                            'due_date' => '2025-01-02',
                            'start_date' => '2025-01-01',
                            'cf_dropdown_task_type' => CfDropdownTaskType::Backend->value,
                            'estimate_in_minutes' => 10,
                        ],
                        [
                            'project_id' => $project->id,
                            'name' => 'B',
                            'description' => 'B',
                            'status' => TaskStatus::Closed->value,
                            'due_date' => '2025-02-02',
                            'start_date' => '2025-02-01',
                            'cf_dropdown_task_type' => CfDropdownTaskType::Frontend->value,
                            'estimate_in_minutes' => 20,
                        ],
                    ))
                    ->has(User::factory()->count(1), 'assignees')
                    ->has(
                        Comment::factory()
                            ->state(new Sequence(
                                ['text' => 'A', 'datetime' => '2025-01-01 00:00:00'],
                                ['text' => 'B', 'datetime' => '2025-01-01 00:00:01'],
                            ))
                            ->count(2)
                    )
                    ->count(2),
                'children'
            )
            ->create([
                'name' => 'parent task name',
                'description' => 'parent task description',
                'status' => TaskStatus::Open->value,
                'project_id' => $project->id,
                'due_date' => '2025-01-31',
                'start_date' => '2025-01-01',
                'cf_dropdown_origin' => CfDropdownOrigin::Support->value,
                'cf_dropdown_scope' => CfDropdownScope::Bug->value,
                'estimate_in_minutes' => 120,
                'is_bug_on_prod' => false,
            ]);
    }

    private function copyTask(array $input): TestResponse
    {
        return $this->postJson('/graphql', [
            'query' => 'mutation copyTask($input: CopyTaskInput!) {
                copyTask(input: $input) {
                    name
                    description
                    status
                    due_date
                    start_date
                    customFields {
                        name
                        value
                    }
                    estimate
                    assignees {
                        id
                    }
                    comments {
                        author_id
                        text
                    }
                    children {
                        name
                        description
                        status
                        due_date
                        start_date
                        customFields {
                            name
                            value
                        }
                        estimate
                        assignees {
                            id
                        }
                        comments {
                            author_id
                            text
                        }
                    }
                }
            }',
            'variables' => ['input' => $input],
        ]);
    }

    private function assertCopiedTaskData(
        Task $task,
        bool $copyDates,
        bool $copyCustomFields,
        bool $copyEstimate,
        bool $copyAssignees,
        bool $copyComments,
        bool $copySubtasks,
    ): void {
        $actualData = $this->copyTask([
            'task_id' => (string)$task->id,
            'new_name' => 'copied parent task',
            'copy_dates' => $copyDates,
            'copy_custom_fields' => $copyCustomFields,
            'copy_estimate' => $copyEstimate,
            'copy_assignees' => $copyAssignees,
            'copy_comments' => $copyComments,
            'copy_subtasks' => $copySubtasks,
        ])->json('data.copyTask');

        $this->assertEquals('copied parent task', $actualData['name']);
        $this->assertEquals('parent task description', $actualData['description']);
        $this->assertEquals(TaskStatus::Open->value, $actualData['status']);

        if ($copyDates) {
            $this->assertEquals('2025-01-31', $actualData['due_date']);
            $this->assertEquals('2025-01-01', $actualData['start_date']);
        } else {
            $this->assertEquals(null, $actualData['due_date']);
            $this->assertEquals(null, $actualData['start_date']);
        }

        if ($copyCustomFields) {
            $this->assertContains(['name' => 'cf_dropdown_origin', 'value' => CfDropdownOrigin::Support->value], $actualData['customFields']);
            $this->assertContains(['name' => 'cf_dropdown_scope', 'value' => CfDropdownScope::Bug->value], $actualData['customFields']);
        } else {
            $this->assertContains(['name' => 'cf_dropdown_origin', 'value' => null], $actualData['customFields']);
            $this->assertContains(['name' => 'cf_dropdown_scope', 'value' => null], $actualData['customFields']);
        }

        if ($copyEstimate) {
            $this->assertEquals(120, $actualData['estimate']);
        } else {
            $this->assertEquals(null, $actualData['estimate']);
        }

        if ($copyAssignees) {
            $this->assertEquals([
                ['id' => (string)$task->assignees[0]->id],
                ['id' => (string)$task->assignees[1]->id],
            ], $actualData['assignees']);
        } else {
            $this->assertEquals([], $actualData['assignees']);
        }

        if ($copyComments) {
            $this->assertEquals([
                ['author_id' => (string)$task->comments[0]->author_id, 'text' => 'parent task comment 1'],
                ['author_id' => (string)$task->comments[1]->author_id, 'text' => 'parent task comment 2'],
                ['author_id' => (string)$task->comments[2]->author_id, 'text' => 'parent task comment 3'],
                ['author_id' => (string)$task->comments[3]->author_id, 'text' => 'parent task comment 4'],
                ['author_id' => (string)$task->comments[4]->author_id, 'text' => 'parent task comment 5'],
            ], $actualData['comments']);
        } else {
            $this->assertEquals([], $actualData['comments']);
        }

        if ($copySubtasks) {
            $childA = $actualData['children'][0];
            $this->assertEquals('A', $childA['name']);
            $this->assertEquals('A', $childA['description']);
            $this->assertEquals(TaskStatus::ToDo->value, $childA['status']);
            if ($copyDates) {
                $this->assertEquals('2025-01-02', $childA['due_date']);
                $this->assertEquals('2025-01-01', $childA['start_date']);
            } else {
                $this->assertEquals(null, $childA['due_date']);
                $this->assertEquals(null, $childA['start_date']);
            }
            if ($copyCustomFields) {
                $this->assertContains(['name' => 'cf_dropdown_task_type', 'value' => CfDropdownTaskType::Backend->value], $childA['customFields']);
            } else {
                $this->assertContains(['name' => 'cf_dropdown_task_type', 'value' => null], $childA['customFields']);
            }
            if ($copyEstimate) {
                $this->assertEquals(10, $childA['estimate']);
            } else {
                $this->assertEquals(null, $childA['estimate']);
            }
            if ($copyAssignees) {
                $this->assertEquals([
                    ['id' => (string)$task->children[0]->assignees[0]->id],
                ], $childA['assignees']);
            } else {
                $this->assertEquals([], $childA['assignees']);
            }
            if ($copyComments) {
                $this->assertEquals([
                    ['author_id' => (string)$task->children[0]->comments[0]->author_id, 'text' => 'A'],
                    ['author_id' => (string)$task->children[0]->comments[1]->author_id, 'text' => 'B'],
                ], $childA['comments']);
            } else {
                $this->assertEquals([], $childA['comments']);
            }

            $childB = $actualData['children'][1];
            $this->assertEquals('B', $childB['name']);
            $this->assertEquals('B', $childB['description']);
            $this->assertEquals(TaskStatus::Closed->value, $childB['status']);
            if ($copyDates) {
                $this->assertEquals('2025-02-02', $childB['due_date']);
                $this->assertEquals('2025-02-01', $childB['start_date']);
            } else {
                $this->assertEquals(null, $childB['due_date']);
                $this->assertEquals(null, $childB['start_date']);
            }
            if ($copyCustomFields) {
                $this->assertContains(['name' => 'cf_dropdown_task_type', 'value' => CfDropdownTaskType::Frontend->value], $childB['customFields']);
            } else {
                $this->assertContains(['name' => 'cf_dropdown_task_type', 'value' => null], $childB['customFields']);
            }
            if ($copyEstimate) {
                $this->assertEquals(20, $childB['estimate']);
            } else {
                $this->assertEquals(null, $childB['estimate']);
            }
            if ($copyAssignees) {
                $this->assertEquals([
                    ['id' => (string)$task->children[1]->assignees[0]->id],
                ], $childB['assignees']);
            } else {
                $this->assertEquals([], $childB['assignees']);
            }
            if ($copyComments) {
                $this->assertEquals([
                    ['author_id' => (string)$task->children[1]->comments[0]->author_id, 'text' => 'A'],
                    ['author_id' => (string)$task->children[1]->comments[1]->author_id, 'text' => 'B'],
                ], $childB['comments']);
            } else {
                $this->assertEquals([], $childB['comments']);
            }
        } else {
            $this->assertEquals([], $actualData['children']);
        }
    }
}
