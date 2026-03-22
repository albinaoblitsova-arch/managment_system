<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class CreateCommentMutationTest extends TestCase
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
        $parameters = $this->taskTestService->makeCreateCommentParameters($task->id, 'Test comment text');
        $this->postJson('/graphql', $parameters)->assertStatus(401);
    }

    public function testCreateCommentInPublicTask()
    {
        $space = Space::factory()->create(['is_private' => false]);
        $project = Project::factory()->create(['is_private' => false, 'space_id' => $space->id]);
        $task = Task::factory()->create(['project_id' => $project->id]);
        $parameters = $this->taskTestService->makeCreateCommentParameters($task->id, 'Test comment text');

        $user = $this->authenticate();
        $response = $this->postJson('/graphql', $parameters);
        $this->assertSuccessfulCommentCreation($response, $task->id, $user->id, 'Test comment text');
        $this->assertCommentInDatabase($response->json('data.createComment.id'), $task->id, $user->id, 'Test comment text');
    }

    public function testCreateCommentInPrivateTask()
    {
        $user = $this->authenticate();

        $privateSpace = Space::factory()->create(['is_private' => true]);
        $publicProjectInPrivateSpace = Project::factory()->create(['is_private' => false, 'space_id' => $privateSpace->id]);
        $taskInPrivateSpace = Task::factory()->create(['project_id' => $publicProjectInPrivateSpace->id]);
        $privateSpaceParameters = $this->taskTestService->makeCreateCommentParameters($taskInPrivateSpace->id, 'Comment in private space');

        $privateSpaceResponse = $this->postJson('/graphql', $privateSpaceParameters);
        $this->checkFieldValidationError($privateSpaceResponse, 'input.task_id');

        $publicProjectInPrivateSpace->members()->attach($user->id);

        $privateSpaceResponse = $this->postJson('/graphql', $privateSpaceParameters);
        $this->assertSuccessfulCommentCreation($privateSpaceResponse, $taskInPrivateSpace->id, $user->id, 'Comment in private space');
        $this->assertCommentInDatabase($privateSpaceResponse->json('data.createComment.id'), $taskInPrivateSpace->id, $user->id, 'Comment in private space');

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $privateProjectInPublicSpace = Project::factory()->create(['is_private' => true, 'space_id' => $publicSpace->id]);
        $taskInPrivateProject = Task::factory()->create(['project_id' => $privateProjectInPublicSpace->id]);
        $privateProjectParameters = $this->taskTestService->makeCreateCommentParameters($taskInPrivateProject->id, 'Comment in private project');

        $privateProjectResponse = $this->postJson('/graphql', $privateProjectParameters);
        $this->checkFieldValidationError($privateProjectResponse, 'input.task_id');

        $privateProjectInPublicSpace->members()->attach($user->id);

        $privateProjectResponse = $this->postJson('/graphql', $privateProjectParameters);
        $this->assertSuccessfulCommentCreation($privateProjectResponse, $taskInPrivateProject->id, $user->id, 'Comment in private project');
        $this->assertCommentInDatabase($privateProjectResponse->json('data.createComment.id'), $taskInPrivateProject->id, $user->id, 'Comment in private project');
    }

    public function testCreateCommentMutationValidation()
    {
        $this->authenticate();
        $response = $this->postJson('/graphql', $this->taskTestService->makeCreateCommentParameters(999, 'text'));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    private function assertSuccessfulCommentCreation(TestResponse $response, int $taskId, int $userId, string $text)
    {
        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'createComment' => [
                        'id' => $response->json('data.createComment.id'),
                        'task_id' => (string)$taskId,
                        'author_id' => (string)$userId,
                        'text' => $text,
                    ],
                ],
            ]);
    }

    private function assertUnauthorizedResponse(TestResponse $response)
    {
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
    }

    private function assertCommentInDatabase(string $commentId, int $taskId, int $userId, string $text)
    {
        $this->assertDatabaseHas('comments', [
            'id' => $commentId,
            'task_id' => $taskId,
            'author_id' => $userId,
            'text' => $text,
        ]);
    }
}
