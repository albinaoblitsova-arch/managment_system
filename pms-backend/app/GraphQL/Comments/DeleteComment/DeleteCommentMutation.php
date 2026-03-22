<?php

declare(strict_types=1);

namespace App\GraphQL\Comments\DeleteComment;

use App\Models\Comment;
use App\Policies\AppPolicyManager;
use App\Rules\CommentAccessible;
use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Mutation;

class DeleteCommentMutation extends Mutation
{
    protected $attributes = [
        'name' => 'deleteComment',
        'description' => 'Deletes a comment',
    ];

    public function type(): Type
    {
        return Type::boolean();
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the comment to delete',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', new CommentAccessible()],
        ];
    }

    public function resolve($root, array $args)
    {
        $comment = Comment::findOrFail((int)$args['id']);
        app(AppPolicyManager::class)->authorize('delete', $comment);

        return $comment->delete();
    }
}
