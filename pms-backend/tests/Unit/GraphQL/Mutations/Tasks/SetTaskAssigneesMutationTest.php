<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\TaskAssignee;
use App\Models\User;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class SetTaskAssigneesMutationTest extends TestCase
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
        $user = User::factory()->create();

        $parameters = $this->taskTestService->makeSetTaskAssigneesParameters($task->id, [(string)$user->id]);
        $this->postJson('/graphql', $parameters)->assertStatus(401);
    }

    public function testSetTaskAssignees()
    {
        $authenticatedUser = $this->authenticate();
        $publicSpace = Space::factory()->create(['is_private' => false]);
        $privateSpace = Space::factory()->create(['is_private' => true]);

        $publicProjectInPublicSpace = Project::factory()->create(['is_private' => false, 'space_id' => $publicSpace->id]);
        $privateProjectInPublicSpace = Project::factory()->create(['is_private' => true, 'space_id' => $publicSpace->id]);
        $publicProjectInPrivateSpace = Project::factory()->create(['is_private' => false, 'space_id' => $privateSpace->id]);
        $privateProjectInPrivateSpace = Project::factory()->create(['is_private' => true, 'space_id' => $privateSpace->id]);

        $taskInPublicSpacePrivateProject = Task::factory()->create(['project_id' => $privateProjectInPublicSpace->id]);
        $taskInPrivateSpacePublicProject = Task::factory()->create(['project_id' => $publicProjectInPrivateSpace->id]);
        $taskInPublicSpacePublicProject = Task::factory()->create(['project_id' => $publicProjectInPublicSpace->id]);
        $taskInPrivateSpacePrivateProject = Task::factory()->create(['project_id' => $privateProjectInPrivateSpace->id]);

        $userOne = User::factory()->create();
        $userTwo = User::factory()->create();
        $userThree = User::factory()->create();

        $postAssigneesUnsuccessfully = function (Task $task, array $userIds): TestResponse {
            $response = $this->postJson('/graphql', $this->taskTestService->makeSetTaskAssigneesParameters($task->id, $userIds));
            $this->assertDatabaseMissing('task_assignees', ['task_id' => $task->id]);
            return $response;
        };

        $getAuthorizationError = function (Task $task, array $userIds) use ($postAssigneesUnsuccessfully): void {
            $response = $postAssigneesUnsuccessfully($task, $userIds);
            $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        };

        $setAssignees = function (Task $task, array $userIds): void {
            $expectedAssigneeIds = array_map(fn ($id) => ['id' => (string)$id], $userIds);
            $this
                ->postJson('/graphql', $this->taskTestService->makeSetTaskAssigneesParameters($task->id, $userIds))
                ->assertStatus(200)
                ->assertJson(['data' => ['setTaskAssignees' => ['id' => (string)$task->id, 'assignees' => $expectedAssigneeIds]]]);

            $actualUserIds = TaskAssignee::query()->where('task_id', $task->id)->pluck('user_id')->toArray();
            $this->assertEqualsCanonicalizing($userIds, $actualUserIds);
        };

        $grantProjectAccess = function (User $user, Project $project): void {
            $project->members()->attach($user->id);
        };

        $setAssignees($taskInPublicSpacePublicProject, [$userOne->id, $userTwo->id]);
        $setAssignees($taskInPublicSpacePublicProject, [$userThree->id]);
        $setAssignees($taskInPublicSpacePublicProject, []);

        foreach ([$taskInPrivateSpacePublicProject, $taskInPublicSpacePrivateProject, $taskInPrivateSpacePrivateProject] as $privateTask) {
            $privateTaskProject = $privateTask->project()->withoutGlobalScope('projectAccessible')->firstOrFail();
            $response = $postAssigneesUnsuccessfully($privateTask, [$userOne->id]);
            $this->checkFieldValidationError($response, 'task_id');
            $grantProjectAccess($authenticatedUser, $privateTaskProject);
            $getAuthorizationError($privateTask, [$userTwo->id]);
            $grantProjectAccess($userTwo, $privateTaskProject);
            $getAuthorizationError($privateTask, [$userOne->id, $userTwo->id]);
            $grantProjectAccess($userOne, $privateTaskProject);
            $setAssignees($privateTask, [$userOne->id, $userTwo->id]);
            $setAssignees($privateTask, []);
        }
    }
}
