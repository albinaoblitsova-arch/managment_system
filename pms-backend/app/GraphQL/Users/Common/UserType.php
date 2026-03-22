<?php

declare(strict_types=1);

namespace App\GraphQL\Users\Common;

use App\Models\User;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class UserType extends GraphQLType
{
    protected $attributes = [
        'name' => 'User',
        'description' => 'A user',
        'model' => User::class,
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the user',
            ],
            'clickup_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'The ClickUp id of the user',
            ],
            'name' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The name of the user',
            ],
            'email' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The email of the user',
            ],
            'projects' => [
                'type' => Type::listOf(GraphQL::type('Project')),
                'description' => 'The projects the user is a member of',
            ],
            'tasks' => [
                'type' => Type::listOf(GraphQL::type('Task')),
                'description' => 'The tasks assigned to the user',
            ],
            'comments' => [
                'type' => Type::listOf(GraphQL::type('Comment')),
                'description' => 'The comments made by the user',
            ],
            'avatar_url' => [
                'type' => Type::string(),
                'description' => "The URL of the user's avatar",
            ],
            'guild' => [
                'type' => GraphQL::type('Guild'),
                'description' => 'The guild the user',
            ],
            'personal_access_token' => [
                'type' => Type::string(),
                'description' => 'The user proprietary information',
            ],
            'deactivated_at' => [
                'type' => Type::string(),
                'description' => 'The date when the user was marked as deactivated',
            ],
        ];
    }
}
