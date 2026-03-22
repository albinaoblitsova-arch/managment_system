<?php

declare(strict_types=1);

namespace App\GraphQL\Comments\UpdateComment;

use App\Models\Comment;
use App\Policies\AppPolicyManager;
use App\Rules\CommentAccessible;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class UpdateCommentMutation extends Mutation
{
    protected $attributes = [
        'name' => 'updateComment',
        'description' => 'Updates an existing comment',
    ];

    public function type(): Type
    {
        return GraphQL::type('Comment');
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the comment to update',
            ],
            'input' => [
                'type' => GraphQL::type('UpdateCommentInput'),
                'description' => 'The input data for updating a comment',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', new CommentAccessible()],
            'input' => ['required', 'array'],
            'input.text' => ['sometimes', 'required', 'string', 'max:65535'],
        ];
    }

    public function resolve($root, array $args)
    {
        /** @var Comment $comment */
        $comment = Comment::findOrFail((int)$args['id']);
        app(AppPolicyManager::class)->authorize('update', $comment);

        $updateCommentDTO = new UpdateCommentDTO($args['input']);

        if ($updateCommentDTO->text !== null) {
            $comment->text = $updateCommentDTO->text;
        }
        $comment->save();

        return $comment;
    }
}
