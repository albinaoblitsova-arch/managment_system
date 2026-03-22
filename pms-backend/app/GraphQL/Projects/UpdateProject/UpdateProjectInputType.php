<?php

declare(strict_types=1);

namespace App\GraphQL\Projects\UpdateProject;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class UpdateProjectInputType extends InputType
{
    protected $attributes = [
        'name' => 'UpdateProjectInput',
        'description' => 'Input type for updating a project',
    ];

    public function fields(): array
    {
        return [
            'name' => [
                'type' => Type::string(),
                'description' => 'The updated name of the project',
            ],
            'description' => [
                'type' => Type::string(),
                'description' => 'The updated description of the project',
            ],
            'is_archived' => [
                'type' => Type::boolean(),
                'description' => 'Whether the project is archived',
            ],
            'is_private' => [
                'type' => Type::boolean(),
                'description' => 'Whether the project is private',
            ],
        ];
    }
}
