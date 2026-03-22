<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use App\Models\User;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TimeRecordTestService;

class UserDailyTimeRecordsQueryTest extends TestCase
{
    private TimeRecordTestService $timeRecordTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->timeRecordTestService = new TimeRecordTestService();
    }

    public function testMustBeAuthenticated(): void
    {
        $parameters = $this->makeUserDailyTimeRecordsQueryParameters('2024-01-15', 1);
        $this->postJson('/graphql', $parameters)->assertStatus(401);
    }

    public function testUserDailyTimeRecordsQuery(): void
    {
        $user = $this->authenticate();

        $targetDate = '2024-01-15';
        $otherDate = '2024-01-16';

        $testData = $this->timeRecordTestService->createDailyTimeRecordsForUser($user, $targetDate, $otherDate);
        $timeValues = $testData['timeValues'];
        $tasks = $testData['tasks'];
        $projects = $testData['projects'];

        $response = $this->postJson('/graphql', $this->makeUserDailyTimeRecordsQueryParameters($targetDate, $user->id));

        $response
            ->assertStatus(200)
            ->assertJson([
                'data' => [
                    'userDailyTimeRecords' => [
                        [
                            'project' => [
                                'id' => (string)$projects[0]->id,
                                'name' => $projects[0]->name,
                            ],
                            'time_records' => [
                                [
                                    'task' => [
                                        'id' => (string)$tasks[0]->id,
                                        'name' => $tasks[0]->name,
                                    ],
                                    'time_record' => [
                                        'task_id' => (string)$tasks[0]->id,
                                        'user_id' => (string)$user->id,
                                        'date' => $targetDate,
                                        'time_in_seconds' => $timeValues['alphaTask1Time'],
                                    ],
                                ],
                                [
                                    'task' => [
                                        'id' => (string)$tasks[0]->id,
                                        'name' => $tasks[0]->name,
                                    ],
                                    'time_record' => [
                                        'task_id' => (string)$tasks[0]->id,
                                        'user_id' => (string)$user->id,
                                        'date' => $targetDate,
                                        'time_in_seconds' => $timeValues['alphaTask2Time'],
                                    ],
                                ],
                            ],
                        ],
                        [
                            'project' => [
                                'id' => (string)$projects[1]->id,
                                'name' => $projects[1]->name,
                            ],
                            'time_records' => [
                                [
                                    'task' => [
                                        'id' => (string)$tasks[1]->id,
                                        'name' => $tasks[1]->name,
                                    ],
                                    'time_record' => [
                                        'task_id' => (string)$tasks[1]->id,
                                        'user_id' => (string)$user->id,
                                        'date' => $targetDate,
                                        'time_in_seconds' => $timeValues['betaTaskTime'],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ]);

        $data = $response->json('data.userDailyTimeRecords');

        $projectAlpha = collect($data)->firstWhere('project.name', 'Project Alpha');
        $projectBeta = collect($data)->firstWhere('project.name', 'Project Beta');

        foreach ($projectAlpha['time_records'] as $record) {
            $this->assertEquals((string)$user->id, $record['time_record']['user_id']);
            $this->assertEquals($targetDate, $record['time_record']['date']);
        }
        foreach ($projectBeta['time_records'] as $record) {
            $this->assertEquals((string)$user->id, $record['time_record']['user_id']);
            $this->assertEquals($targetDate, $record['time_record']['date']);
        }
    }

    public function testUserDailyTimeRecordsQueryForSpecificUser(): void
    {
        $user = $this->authenticate();
        $otherUser = User::factory()->create();

        $date = '2024-01-15';
        $currentUserTime = 3600;
        $otherUserTime = 1800;

        $projectData = $this->timeRecordTestService->createTimeRecordsForUserAndProject($user, 'Test Project', $date, $currentUserTime);

        $this->timeRecordTestService->createTimeRecordForTask($otherUser, $projectData['task'], $date, $otherUserTime);

        $response = $this->postJson('/graphql', $this->makeUserDailyTimeRecordsQueryParameters($date, $otherUser->id));

        $response
            ->assertStatus(200)
            ->assertJson([
                'data' => [
                    'userDailyTimeRecords' => [
                        [
                            'project' => [
                                'id' => (string)$projectData['project']->id,
                                'name' => $projectData['project']->name,
                            ],
                            'time_records' => [
                                [
                                    'task' => [
                                        'id' => (string)$projectData['task']->id,
                                        'name' => $projectData['task']->name,
                                    ],
                                    'time_record' => [
                                        'task_id' => (string)$projectData['task']->id,
                                        'user_id' => (string)$otherUser->id,
                                        'date' => $date,
                                        'time_in_seconds' => $otherUserTime,
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ]);
    }

    private function makeUserDailyTimeRecordsQueryParameters(string $date, int $userId): array
    {
        $query = '
            query UserDailyTimeRecords($date: Date!, $userId: NumericString!) {
                userDailyTimeRecords(date: $date, user_id: $userId) {
                    project {
                        id
                        name
                    }
                    time_records {
                        task {
                            id
                            name
                        }
                        time_record {
                            task_id
                            user_id
                            time_in_seconds
                            date
                        }
                    }
                }
            }
        ';

        return [
            'query' => $query,
            'variables' => [
                'date' => $date,
                'userId' => (string)$userId,
            ],
        ];
    }
}
