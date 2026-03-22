<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces\CreateSpace;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class CreateSpaceInputType extends InputType
{
    protected $attributes = [
        'name' => 'CreateSpaceInput',
        'description' => 'Input type for creating a new space',
    ];

    public function fields(): array
    {
        return [
            'name' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The name of the space',
            ],
            'is_private' => [
                'type' => Type::nonNull(Type::boolean()),
                'description' => 'Whether the space is private',
            ],
            'is_archived' => [
                'type' => Type::nonNull(Type::boolean()),
                'description' => 'Whether the space is archived',
            ],
        ];
    }
}
