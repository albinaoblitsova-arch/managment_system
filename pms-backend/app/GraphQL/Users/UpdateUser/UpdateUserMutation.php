<?php

declare(strict_types=1);

namespace App\GraphQL\Users\UpdateUser;

use App\Models\User;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class UpdateUserMutation extends Mutation
{
    protected $attributes = [
        'name' => 'updateUser',
        'description' => 'Updates an existing user',
    ];

    public function type(): Type
    {
        return GraphQL::type('User');
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the user to update',
            ],
            'input' => [
                'type' => GraphQL::type('UpdateUserInput'),
                'description' => 'The input data for updating a user',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', 'exists:users,id'],
            'input' => ['required', 'array'],
            'input.name' => ['sometimes', 'required', 'string', 'max:250'],
            'input.email' => ['sometimes', 'required', 'email', 'unique:users,email,' . $args['id']],
        ];
    }

    public function resolve($root, array $args)
    {
        /** @var User $user */
        $user = User::findOrFail((int)$args['id']);

        $updateUserDTO = new UpdateUserDTO($args['input']);
        foreach ($updateUserDTO->toArray() as $field => $value) {
            $user->{$field} = $value;
        }
        $user->save();

        return $user;
    }
}
