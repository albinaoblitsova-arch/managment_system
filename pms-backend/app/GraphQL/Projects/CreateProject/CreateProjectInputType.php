<?php

declare(strict_types=1);

namespace App\GraphQL\Projects\CreateProject;

use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class CreateProjectInputType extends InputType
{
    protected $attributes = [
        'name' => 'CreateProjectInput',
        'description' => 'Input type for creating a new project',
    ];

    public function fields(): array
    {
        return [
            'space_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'The ID of the space this project belongs to',
            ],
            'folder_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'The ID of the folder this project belongs to',
            ],
            'name' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The name of the project',
            ],
            'is_archived' => [
                'type' => Type::nonNull(Type::boolean()),
                'description' => 'Whether the project is archived',
            ],
            'is_private' => [
                'type' => Type::nonNull(Type::boolean()),
                'description' => 'Whether the project is private',
            ],
        ];
    }
}
