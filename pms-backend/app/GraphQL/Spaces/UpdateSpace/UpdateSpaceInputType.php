<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces\UpdateSpace;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class UpdateSpaceInputType extends InputType
{
    protected $attributes = [
        'name' => 'UpdateSpaceInput',
        'description' => 'Input type for updating a space',
    ];

    public function fields(): array
    {
        return [
            'name' => [
                'type' => Type::string(),
                'description' => 'The updated name of the space',
            ],
            'is_private' => [
                'type' => Type::boolean(),
                'description' => 'Whether the space is private',
            ],
            'is_archived' => [
                'type' => Type::boolean(),
                'description' => 'Whether the space is archived',
            ],
        ];
    }
}
