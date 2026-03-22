<?php

declare(strict_types=1);

namespace App\GraphQL\Comments\UpdateComment;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class UpdateCommentInputType extends InputType
{
    protected $attributes = [
        'name' => 'UpdateCommentInput',
        'description' => 'Input type for updating a comment',
    ];

    public function fields(): array
    {
        return [
            'text' => [
                'type' => Type::string(),
                'description' => 'The updated text content of the comment',
            ],
        ];
    }
}
