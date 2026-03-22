<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks;

use App\Models\Comment;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class UpdateCommentMutationTest extends TestCase
{
    private TaskTestService $taskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
    }

    public function testMustHaveAccess()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);
        $project = Project::factory()->create(['is_private' => true, 'space_id' => $space->id]);
        $task = Task::factory()->create(['project_id' => $project->id]);

        $project->members()->attach($user->id);

        $createResponse = $this->postJson('/graphql', $this->taskTestService->makeCreateCommentParameters($task->id, 'Test comment'));
        $createResponse->assertStatus(200);
        $commentId = $createResponse->json('data.createComment.id');

        $project->members()->detach($user->id);

        $updateResponse = $this->postJson('/graphql', $this->taskTestService->makeUpdateCommentParameters($commentId, 'Updated comment'));
        $this->checkFieldValidationError($updateResponse, 'id');
        $this->assertDatabaseHas('comments', ['id' => $commentId, 'text' => 'Test comment']);
    }

    public function testMustBeAuthor()
    {
        $user = $this->authenticate();
        $space = Space::factory()->create(['is_private' => true]);
        $project = Project::factory()->create(['is_private' => true, 'space_id' => $space->id]);
        $task = Task::factory()->create(['project_id' => $project->id]);
        $comment = Comment::factory()->create(['task_id' => $task->id]);

        $project->members()->attach($user->id);

        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateCommentParameters($comment->id, 'Updated comment'));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        $this->assertDatabaseHas('comments', ['id' => $comment->id, 'text' => $comment->text]);

        $createResponse = $this->postJson('/graphql', $this->taskTestService->makeCreateCommentParameters($task->id, 'Test comment'));
        $createResponse->assertStatus(200);
        $commentId = $createResponse->json('data.createComment.id');
        $updateResponse = $this->postJson('/graphql', $this->taskTestService->makeUpdateCommentParameters($commentId, 'Updated comment'));
        $updateResponse->assertStatus(200)->assertJson(['data' => ['updateComment' => ['id' => $commentId, 'text' => 'Updated comment']]]);
        $this->assertDatabaseHas('comments', ['id' => $commentId, 'text' => 'Updated comment']);
    }

    public function testUpdateNonExistentComment()
    {
        $this->authenticate();
        $response = $this->postJson('/graphql', $this->taskTestService->makeUpdateCommentParameters(999, 'Updated comment'));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }
}
