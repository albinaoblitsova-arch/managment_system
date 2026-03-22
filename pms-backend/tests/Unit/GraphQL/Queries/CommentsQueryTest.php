<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use App\Models\Comment;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

class CommentsQueryTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
    }

    public function testMustBeAuthenticated()
    {
        $parameters = $this->makeQueryParameters(3);
        $this->postJson('/graphql', $parameters)->assertStatus(401);
    }

    public function testCommentFields()
    {
        $user = $this->authenticate();
        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $publicTask = Task::factory()->create(['project_id' => $publicProject->id]);
        $comment = Comment::factory()->create(['task_id' => $publicTask->id, 'author_id' => $user->id]);

        Space::query()->where('id', '<>', $publicSpace->id)->update(['is_private' => true]);

        $response = $this->postJson('/graphql', $this->makeQueryParameters(1));
        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'comments' => [
                        'data' => [
                            [
                                'id' => (string)$comment->id,
                                'text' => $comment->text,
                                'datetime' => $comment->datetime->setTimezone('UTC')->toIso8601String(),
                                'author' => [
                                    'id' => (string)$comment->author_id,
                                    'name' => $comment->author->name,
                                ],
                                'task' => [
                                    'id' => (string)$comment->task_id,
                                    'name' => $comment->task->name,
                                ],
                            ],
                        ],
                        'paginatorInfo' => [
                            'total' => 1,
                            'currentPage' => 1,
                        ],
                    ],
                ],
            ]);
    }

    public function testCommentsQuery()
    {
        $user = $this->authenticate();

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $publicTask = Task::factory()->create(['project_id' => $publicProject->id]);
        $publicComment = Comment::factory()->create(['task_id' => $publicTask->id, 'author_id' => $user->id]);

        $privateSpace = Space::factory()->create(['is_private' => true]);
        $privateProject = Project::factory()->create(['space_id' => $privateSpace->id, 'is_private' => true]);
        $privateTask = Task::factory()->create(['project_id' => $privateProject->id]);
        $privateComment = Comment::factory()->create(['task_id' => $privateTask->id, 'author_id' => $user->id]);

        Space::query()->whereNotIn('id', [$publicSpace->id, $privateSpace->id])->update(['is_private' => true]);

        $this->checkCommentsQuery(2, 1, [$publicComment->id]);
        $privateProject->members()->attach($user->id);
        $this->checkCommentsQuery(2, 2, [$publicComment->id, $privateComment->id]);
        $this->checkCommentsQuery(1, 2, null);
    }

    public function testCommentsQueryOrder()
    {
        $this->authenticate();

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $publicTask = Task::factory()->create(['project_id' => $publicProject->id]);

        /** @var TaskTestService $service */
        $service = app(TaskTestService::class);

        $this->postJson('/graphql', $service->makeCreateCommentParameters($publicTask->id, 'Comment 1'));
        $this->postJson('/graphql', $service->makeCreateCommentParameters($publicTask->id, 'Comment 2'));
        $this->postJson('/graphql', $service->makeCreateCommentParameters($publicTask->id, 'Comment 3'));

        $response = $this->postJson('/graphql', $this->makeQueryParameters(3));
        $commentIdsInInitialOrder = array_column($response->json('data.comments.data'), 'id');

        $this->postJson('/graphql', $service->makeUpdateCommentParameters($commentIdsInInitialOrder[1], 'Updated comment text'));

        $response = $this->postJson('/graphql', $this->makeQueryParameters(3));
        $commentIdsInUpdatedOrder = array_column($response->json('data.comments.data'), 'id');

        $this->assertEquals($commentIdsInInitialOrder, $commentIdsInUpdatedOrder);
    }

    private function checkCommentsQuery(int $requestedPageCount, int $expectedTotalCount, ?array $expectedSpaceIds): void
    {
        $response = $this->postJson('/graphql', $this->makeQueryParameters($requestedPageCount));

        $response->assertStatus(200)->assertJsonStructure(['data' => ['comments' => ['data' => [['id']]]]]);

        $this->assertEquals(1, $response->json('data.comments.paginatorInfo.currentPage'));
        $this->assertEquals($expectedTotalCount, $response->json('data.comments.paginatorInfo.total'));

        if ($expectedSpaceIds !== null) {
            $this->assertEqualsCanonicalizing(
                array_map(fn ($id) => (string)$id, $expectedSpaceIds),
                array_column($response->json('data.comments.data'), 'id'),
            );
        }
    }

    private function makeQueryParameters(int $first): array
    {
        return [
            'query' => '
                query($first: Int!) {
                    comments(first: $first) {
                        data {
                            id
                            text
                            datetime
                            author {
                                id
                                name
                            }
                            task {
                                id
                                name
                            }
                        }
                        paginatorInfo {
                            total
                            currentPage
                        }
                    }
                }
            ',
            'variables' => [
                'first' => $first,
            ],
        ];
    }
}
