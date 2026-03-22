<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use App\Enums\CustomFields\CfDropdownTaskType;
use App\Models\Comment;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\TimeRecord;
use App\Models\User;
use Carbon\Carbon;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class TasksQueryTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $parameters = $this->taskTestService->makeQueryParameters(3);
        $this->postJson('/graphql', $parameters)->assertStatus(401);
    }

    public function testTasksQueryAccess()
    {
        $user = $this->authenticate();

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $publicTask = Task::factory()->create(['project_id' => $publicProject->id]);

        $privateSpace = Space::factory()->create(['is_private' => true]);
        $privateProject = Project::factory()->create(['space_id' => $privateSpace->id, 'is_private' => true]);
        $privateTask = Task::factory()->create(['project_id' => $privateProject->id]);

        Space::query()->whereNotIn('id', [$publicSpace->id, $privateSpace->id])->update(['is_private' => true]);

        $this->checkTasksQuery(2, 1, [$publicTask->id]);
        $privateProject->members()->attach($user->id);
        $this->checkTasksQuery(2, 2, [$publicTask->id, $privateTask->id]);
        $this->checkTasksQuery(1, 2, null);
    }

    public function testTasksQueryTimeRecords()
    {
        $this->authenticate();

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);

        $tasks = Task::factory()->count(5)->create(['project_id' => $publicProject->id]);
        $users = User::factory()->count(3)->create();
        foreach ($tasks as $task) {
            foreach ($users as $user) {
                for ($i = 7; $i-- >= 0;) {
                    TimeRecord::factory()->create([
                        'user_id' => $user->id,
                        'task_id' => $task->id,
                    ]);
                }
            }
        }

        $parameters = [
            'query' => '
                {
                    tasks(first: 3) {
                        data {
                            id
                            weeek_id
                            name
                            type
                            status
                            due_date
                            total_time_recorded
                            time_recorded_by_users {
                                user {
                                    id
                                    name
                                }
                                time_in_seconds
                                date
                            }
                            is_bug_on_prod
                        }
                        paginatorInfo {
                            total
                            currentPage
                        }
                    }
                }
            ',
        ];

        $response = $this->postJson('/graphql', $parameters);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'tasks' => [
                        'data' => [
                            '*' => [
                                'id',
                                'weeek_id',
                                'name',
                                'type',
                                'status',
                                'due_date',
                                'total_time_recorded',
                                'time_recorded_by_users' => [
                                    '*' => [
                                        'user' => [
                                            'id',
                                            'name',
                                        ],
                                        'time_in_seconds',
                                        'date',
                                    ],
                                ],
                            ],
                        ],
                        'paginatorInfo' => [
                            'total',
                            'currentPage',
                        ],
                    ],
                ],
            ]);

        $this->assertCount(3, $response->json('data.tasks.data'));
        $this->assertEquals(5, $response->json('data.tasks.paginatorInfo.total'));
        $this->assertEquals(1, $response->json('data.tasks.paginatorInfo.currentPage'));
    }

    public function testTasksQueryWithEstimateFilter()
    {
        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        Task::factory()->create(['project_id' => $publicProject->id, 'estimate_in_minutes' => 3600]); // 1 hour
        Task::factory()->create(['project_id' => $publicProject->id, 'estimate_in_minutes' => 7200]); // 2 hours
        Task::factory()->create(['project_id' => $publicProject->id, 'estimate_in_minutes' => 10800]); // 3 hours
        Task::factory()->create(['project_id' => $publicProject->id, 'estimate_in_minutes' => 14400]); // 4 hours
        Task::factory()->create(['project_id' => $publicProject->id, 'estimate_in_minutes' => 18000]); // 5 hours

        $this->authenticate();

        $query = '
            query TasksWithEstimateFilter($filters: TaskFilters) {
                tasks(first: 10, filters: $filters) {
                    data {
                        id
                        name
                        estimate
                    }
                    paginatorInfo {
                        total
                    }
                }
            }
        ';

        // Test "greater than" filter
        $response = $this->postJson('/graphql', ['query' => $query, 'variables' => ['filters' => ['estimate' => ['value' => 10800, 'operator' => 'GT']]]]);
        $response->assertStatus(200)->assertJson(['data' => ['tasks' => ['paginatorInfo' => ['total' => 2]]]]);
        $tasks = $response->json('data.tasks.data');
        foreach ($tasks as $task) {
            $this->assertGreaterThan(10800, $task['estimate']);
        }

        // Test "greater than or equal" filter
        $response = $this->postJson('/graphql', ['query' => $query, 'variables' => ['filters' => ['estimate' => ['value' => 10800, 'operator' => 'GTE']]]]);
        $response->assertStatus(200)->assertJson(['data' => ['tasks' => ['paginatorInfo' => ['total' => 3]]]]);
        $tasks = $response->json('data.tasks.data');
        foreach ($tasks as $task) {
            $this->assertGreaterThanOrEqual(10800, $task['estimate']);
        }

        // Test "less than" filter
        $response = $this->postJson('/graphql', ['query' => $query, 'variables' => ['filters' => ['estimate' => ['value' => 18000, 'operator' => 'LT']]]]);
        $response->assertStatus(200)->assertJson(['data' => ['tasks' => ['paginatorInfo' => ['total' => 4]]]]);
        $tasks = $response->json('data.tasks.data');
        foreach ($tasks as $task) {
            $this->assertLessThan(18000, $task['estimate']);
        }

        // Test "less than or equal" filter
        $response = $this->postJson('/graphql', ['query' => $query, 'variables' => ['filters' => ['estimate' => ['value' => 7200, 'operator' => 'LTE']]]]);
        $response->assertStatus(200)->assertJson(['data' => ['tasks' => ['paginatorInfo' => ['total' => 2]]]]);
        $tasks = $response->json('data.tasks.data');
        foreach ($tasks as $task) {
            $this->assertLessThanOrEqual(7200, $task['estimate']);
        }

        // Test "equals" filter
        $response = $this->postJson('/graphql', ['query' => $query, 'variables' => ['filters' => ['estimate' => ['value' => 18000, 'operator' => 'EQ']]]]);
        $response->assertStatus(200)->assertJson(['data' => ['tasks' => ['paginatorInfo' => ['total' => 1]]]]);
        $tasks = $response->json('data.tasks.data');
        foreach ($tasks as $task) {
            $this->assertEquals(18000, $task['estimate']);
        }
    }

    public function testTasksQueryLastComment()
    {
        $this->authenticate();

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $task = Task::factory()->create(['project_id' => $publicProject->id]);

        // Create multiple comments for the task
        $comments = Comment::factory()->createMany([
            [
                'task_id' => $task->id,
                'text' => 'First comment',
                'datetime' => Carbon::now()->subDays(2),
            ],
            [
                'task_id' => $task->id,
                'text' => 'Second comment',
                'datetime' => Carbon::now()->subDay(),
            ],
            [
                'task_id' => $task->id,
                'text' => 'Last comment',
                'datetime' => Carbon::now(),
            ],
        ]);

        $lastComment = $comments->last();

        $query = '
            query {
                tasks(first: 1) {
                    data {
                        id
                        name
                        lastComment {
                            id
                            text
                            datetime
                        }
                    }
                }
            }
        ';

        $response = $this->postJson('/graphql', ['query' => $query]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'tasks' => [
                        'data' => [
                            [
                                'id',
                                'name',
                                'lastComment' => [
                                    'id',
                                    'text',
                                    'datetime',
                                ],
                            ],
                        ],
                    ],
                ],
            ])
            ->assertJson([
                'data' => [
                    'tasks' => [
                        'data' => [
                            [
                                'id' => $task->id,
                                'lastComment' => [
                                    'id' => $lastComment->id,
                                    'text' => 'Last comment',
                                ],
                            ],
                        ],
                    ],
                ],
            ]);

        // Проверяем, что возвращенный комментарий действительно последний по времени, при проверке округляем оба значения до секунд
        $returnedDatetime = Carbon::parse($response->json('data.tasks.data.0.lastComment.datetime'));
        $this->assertTrue(
            $returnedDatetime
                ->copy()
                ->startOfSecond()
                ->equalTo(
                    $lastComment->datetime
                        ->copy()
                        ->startOfSecond()
                )
        );
    }

    public function testTasksSortByDueDate()
    {
        $this->authenticate();

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);

        // Create tasks with different due dates
        $tasks = Task::factory()->createMany([
            ['project_id' => $publicProject->id, 'due_date' => '2023-06-01'],
            ['project_id' => $publicProject->id, 'due_date' => '2023-05-15'],
            ['project_id' => $publicProject->id, 'due_date' => null],
            ['project_id' => $publicProject->id, 'due_date' => '2023-06-15'],
        ]);

        $query = '
            query Tasks($sort: [TaskSort!]) {
                tasks(sort: $sort) {
                    data {
                        id
                        due_date
                    }
                }
            }
        ';

        // Test ascending order
        $response = $this->postJson('/graphql', [
            'query' => $query,
            'variables' => ['sort' => [['due_date' => 'ASC']]],
        ]);

        $response->assertStatus(200);
        $data = $response->json('data.tasks.data');
        $this->assertEquals([$tasks[1]->id, $tasks[0]->id, $tasks[3]->id, $tasks[2]->id], array_column($data, 'id'));

        // Test descending order
        $response = $this->postJson('/graphql', [
            'query' => $query,
            'variables' => ['sort' => [['due_date' => 'DESC']]],
        ]);

        $response->assertStatus(200);
        $data = $response->json('data.tasks.data');
        $this->assertEquals([$tasks[3]->id, $tasks[0]->id, $tasks[1]->id, $tasks[2]->id], array_column($data, 'id'));
    }

    public function testTasksQueryWithCfDropdownTaskTypeFilter()
    {
        $this->authenticate();

        $publicSpace = Space::factory()->create(['is_private' => false, 'name' => 'Projects']);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);

        Task::factory()->create(['project_id' => $publicProject->id, 'cf_dropdown_task_type' => CfDropdownTaskType::Backend->value]);
        Task::factory()->create(['project_id' => $publicProject->id, 'cf_dropdown_task_type' => CfDropdownTaskType::Frontend->value]);
        Task::factory()->create(['project_id' => $publicProject->id, 'cf_dropdown_task_type' => CfDropdownTaskType::Design->value]);

        $valuesFilter = ['Backend', 'Frontend'];

        $query = '
            query TasksWithCfDropdownTaskTypeFilter($filters: TaskFilters) {
                tasks(first: 10, filters: $filters) {
                    data {
                        id
                        name
                        customFields {
                            type
                            name
                            value
                        }
                    }
                    paginatorInfo {
                        total
                    }
                }
            }
        ';
        $response = $this->postJson('/graphql', [
            'query' => $query,
            'variables' => [
                'filters' => [
                    'cf_dropdown_task_type' => [
                        'operator' => 'IN',
                        'values' => $valuesFilter,
                    ],
                ],
            ],
        ]);

        $response->assertStatus(200);
        $response->assertJson(['data' => ['tasks' => ['paginatorInfo' => ['total' => 2]]]]);
        $tasks = $response->json('data.tasks.data');

        $cfDropdownTaskTypeValueList = [];
        foreach ($tasks as $task) {
            foreach ($task['customFields'] as $customField) {
                if ($customField['name'] === 'cf_dropdown_task_type') {
                    $cfDropdownTaskTypeValueList[] = $customField['value'];
                }
            }
        }

        $this->assertEqualsCanonicalizing($valuesFilter, $cfDropdownTaskTypeValueList);
    }

    public function testTasksQueryWithCustomFields()
    {
        $this->authenticate();

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false, 'name' => 'Contacts']);
        $task = Task::factory()->create(['project_id' => $publicProject->id]);

        $query = '
            query {
                tasks(first: 10) {
                    data {
                        id
                        customFields {
                            name
                        }
                        children {
                            id
                            customFields {
                                name
                            }
                        }
                    }
                }
            }
        ';

        $response = $this->postJson('/graphql', ['query' => $query]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'tasks' => [
                        'data' => [
                            '*' => [
                                'id',
                                'customFields' => [
                                    '*' => [
                                        'name',
                                    ],
                                ],
                                'children' => [
                                    '*' => [
                                        'id',
                                        'customFields' => [
                                            '*' => [
                                                'name',
                                            ],
                                        ],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ]);

        $this->assertContains(
            (string)$task->id,
            array_column($response->json('data.tasks.data'), 'id')
        );
    }

    private function checkTasksQuery(int $requestedPageCount, int $expectedTotalCount, ?array $expectedTaskIds): void
    {
        $response = $this->postJson('/graphql', $this->taskTestService->makeQueryParameters($requestedPageCount));

        $response->assertStatus(200)->assertJsonStructure(['data' => ['tasks' => ['data' => [['id']]]]]);

        $this->assertEquals(1, $response->json('data.tasks.paginatorInfo.currentPage'));
        $this->assertEquals($expectedTotalCount, $response->json('data.tasks.paginatorInfo.total'));

        if ($expectedTaskIds !== null) {
            $this->assertEqualsCanonicalizing(
                array_map(fn ($id) => (string)$id, $expectedTaskIds),
                array_column($response->json('data.tasks.data'), 'id')
            );
        }
    }
}
