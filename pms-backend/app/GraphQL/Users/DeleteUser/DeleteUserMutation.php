<?php

declare(strict_types=1);

namespace App\GraphQL\Users\DeleteUser;

use App\Models\User;
use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Mutation;

class DeleteUserMutation extends Mutation
{
    protected $attributes = [
        'name' => 'deleteUser',
        'description' => 'Deletes a user',
    ];

    public function type(): Type
    {
        return Type::boolean();
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the user to delete',
            ],
        ];
    }

    public function resolve($root, array $args)
    {
        $user = User::findOrFail((int)$args['id']);
        return $user->delete();
    }
}
