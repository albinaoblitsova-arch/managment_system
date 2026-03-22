<?php

declare(strict_types=1);

namespace App\GraphQL\Comments;

use App\Models\Comment;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class CommentType extends GraphQLType
{
    protected $attributes = [
        'name' => 'Comment',
        'description' => 'A comment',
        'model' => Comment::class,
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the comment',
            ],
            'task_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the task this comment belongs to',
            ],
            'author_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the user who authored this comment',
            ],
            'text' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The text content of the comment',
            ],
            'datetime' => [
                'type' => Type::nonNull(GraphQL::type('DateTimeTz')),
                'description' => 'The date and time when the comment was created',
            ],
            'task' => [
                'type' => GraphQL::type('Task'),
                'description' => 'The task this comment belongs to',
            ],
            'author' => [
                'type' => GraphQL::type('User'),
                'description' => 'The user who authored this comment',
            ],
        ];
    }
}
