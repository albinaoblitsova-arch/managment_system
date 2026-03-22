<?php

declare(strict_types=1);

namespace App\GraphQL\Projects;

use App\Models\Project;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class ProjectType extends GraphQLType
{
    protected $attributes = [
        'name' => 'Project',
        'description' => 'A project',
        'model' => Project::class,
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the project',
            ],
            'folder_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'The id of the folder this project belongs to',
            ],
            'space_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the space this project belongs to',
            ],
            'name' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The name of the project',
            ],
            'description' => [
                'type' => Type::string(),
                'description' => 'The description of the project',
            ],
            'is_archived' => [
                'type' => Type::nonNull(Type::boolean()),
                'description' => 'Whether the project is archived',
            ],
            'is_private' => [
                'type' => Type::nonNull(Type::boolean()),
                'description' => 'Whether the project is private',
            ],
            'folder' => [
                'type' => GraphQL::type('Folder'),
                'description' => 'The folder this project belongs to',
            ],
            'space' => [
                'type' => GraphQL::type('Space'),
                'description' => 'The space this project belongs to',
            ],
            'tasks' => [
                'type' => Type::listOf(GraphQL::type('Task')),
                'description' => 'The tasks in this project',
            ],
            'members' => [
                'type' => Type::listOf(GraphQL::type('User')),
                'description' => 'The members of this project',
            ],
            'allowedTaskStatuses' => [
                'type' => Type::listOf(Type::string()),
                'description' => 'The allowed task statuses for this project',
            ],
            'allowedTaskTypes' => [
                'type' => Type::listOf(Type::string()),
                'description' => 'The allowed task types for this project',
            ],
        ];
    }
}
