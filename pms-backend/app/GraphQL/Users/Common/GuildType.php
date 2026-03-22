<?php

declare(strict_types=1);

namespace App\GraphQL\Users\Common;

use App\Enums\GuildPermissionType;
use App\Models\Guild;
use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Type as GraphQLType;

class GuildType extends GraphQLType
{
    protected $attributes = [
        'name' => 'Guild',
        'description' => 'A guild',
        'model' => Guild::class,
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the guild',
            ],
            'name' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The name of the guild',
            ],
            'permissions' => [
                'type' => Type::listOf(Type::nonNull(GraphQL::type('GuildPermissionEnum'))),
                'description' => 'The permissions of the guild',
                'resolve' => function (Guild $guild): array {
                    $unrestrictedGuilds = [
                        'Project Managers',
                        'Digital Project Managers',
                        'Top Managers',
                        'Business Development Managers',
                        'Support Managers',
                    ];
                    $access = [];
                    if (in_array($guild->name, $unrestrictedGuilds, true)) {
                        $access = [
                            GuildPermissionType::LOG_TIME_IN_DISTANT_PAST_FOR_ALL->value,
                            GuildPermissionType::LOG_TIME_IN_PRESENT_FOR_ALL->value,
                        ];
                    }

                    return $access;
                },
            ],
        ];
    }
}
