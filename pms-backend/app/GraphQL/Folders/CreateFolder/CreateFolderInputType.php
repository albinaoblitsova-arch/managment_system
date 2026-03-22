<?php

declare(strict_types=1);

namespace App\GraphQL\Folders\CreateFolder;

use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class CreateFolderInputType extends InputType
{
    protected $attributes = [
        'name' => 'CreateFolderInput',
        'description' => 'Input type for creating a new folder',
    ];

    public function fields(): array
    {
        return [
            'space_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The ID of the space this folder belongs to',
            ],
            'name' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The name of the folder',
            ],
            'is_archived' => [
                'type' => Type::nonNull(Type::boolean()),
                'description' => 'Whether the folder is archived',
            ],
        ];
    }
}
