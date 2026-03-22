<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces;

use App\GraphQL\Common\FilterApplicator;
use App\Models\Space;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class SpaceType extends GraphQLType
{
    use FilterApplicator;

    protected $attributes = [
        'name' => 'Space',
        'description' => 'A space',
        'model' => Space::class,
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The id of the space',
            ],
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
            'folders' => [
                'type' => Type::listOf(GraphQL::type('Folder')),
                'description' => 'The folders in this space',
            ],
            'projects' => [
                'type' => Type::listOf(GraphQL::type('Project')),
                'description' => 'The projects in this space',
                'args' => [
                    'withoutFolder' => [
                        'type' => Type::boolean(),
                        'description' => 'Filter projects without a folder',
                    ],
                    'nameFilter' => [
                        'type' => Type::string(),
                        'description' => 'Filter projects by name (case-insensitive partial match)',
                    ],
                ],
                'resolve' => function ($root, $args) {
                    $query = $root->projects();
                    if (isset($args['withoutFolder']) && $args['withoutFolder']) {
                        $query->whereNull('folder_id');
                    }
                    if (isset($args['nameFilter'])) {
                        $this->applyLikeFilter($query, 'name', $args['nameFilter']);
                    }
                    return $query->get();
                },
            ],
        ];
    }
}
