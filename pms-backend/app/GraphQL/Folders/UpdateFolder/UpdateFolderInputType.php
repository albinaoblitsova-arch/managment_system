<?php

declare(strict_types=1);

namespace App\GraphQL\Folders\UpdateFolder;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class UpdateFolderInputType extends InputType
{
    protected $attributes = [
        'name' => 'UpdateFolderInput',
        'description' => 'Input type for updating a folder',
    ];

    public function fields(): array
    {
        return [
            'name' => [
                'type' => Type::string(),
                'description' => 'The updated name of the folder',
            ],
            'is_archived' => [
                'type' => Type::boolean(),
                'description' => 'Whether the folder is archived',
            ],
        ];
    }
}
