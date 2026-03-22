<?php

declare(strict_types=1);

namespace App\GraphQL\Comments\CreateComment;

use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class CreateCommentInputType extends InputType
{
    protected $attributes = [
        'name' => 'CreateCommentInput',
        'description' => 'Input type for creating a new comment',
    ];

    public function fields(): array
    {
        return [
            'task_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The ID of the task this comment belongs to',
            ],
            'text' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The text content of the comment',
            ],
        ];
    }
}
