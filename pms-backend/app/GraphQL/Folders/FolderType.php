<?php

declare(strict_types=1);

namespace App\GraphQL\Folders;

use App\Models\Folder;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class FolderType extends GraphQLType
{
    protected $attributes = [
        'name' => 'Folder',
        'description' => 'A folder',
        'model' => Folder::class,
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the folder',
            ],
            'space_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the space this folder belongs to',
            ],
            'name' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The name of the folder',
            ],
            'is_archived' => [
                'type' => Type::nonNull(Type::boolean()),
                'description' => 'Whether the folder is archived',
            ],
            'space' => [
                'type' => GraphQL::type('Space'),
                'description' => 'The space this folder belongs to',
            ],
            'projects' => [
                'type' => Type::listOf(GraphQL::type('Project')),
                'description' => 'The projects in this folder',
            ],
        ];
    }
}
