<?php

declare(strict_types=1);

namespace App\GraphQL\Comments\CreateComment;

use App\Models\Comment;
use App\Models\Task;
use App\Models\User;
use App\Policies\AppPolicyManager;
use App\Rules\TaskAccessible;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class CreateCommentMutation extends Mutation
{
    protected $attributes = [
        'name' => 'createComment',
        'description' => 'Creates a new comment',
    ];

    public function type(): Type
    {
        return GraphQL::type('Comment');
    }

    public function args(): array
    {
        return [
            'input' => [
                'type' => GraphQL::type('CreateCommentInput'),
                'description' => 'The input data for creating a comment',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'input' => ['required', 'array'],
            'input.task_id' => ['required', new TaskAccessible()],
            'input.text' => ['required', 'string', 'max:65535'],
        ];
    }

    public function resolve($root, array $args)
    {
        $input = $args['input'];
        $task = Task::findOrFail((int)$input['task_id']);
        app(AppPolicyManager::class)->authorize('create', [Comment::class, $task]);

        /** @var User $user */
        $user = Auth::user();

        $createCommentDTO = new CreateCommentDTO(array_merge($input, ['author_id' => $user->id]));

        $comment = new Comment();
        $comment->task_id = $createCommentDTO->task_id;
        $comment->author_id = $createCommentDTO->author_id;
        $comment->text = $createCommentDTO->text;
        $comment->datetime = now();
        $comment->save();

        return $comment;
    }
}
