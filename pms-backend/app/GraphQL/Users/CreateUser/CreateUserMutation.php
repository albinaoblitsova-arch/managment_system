<?php

declare(strict_types=1);

namespace App\GraphQL\Users\CreateUser;

use App\Models\User;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class CreateUserMutation extends Mutation
{
    protected $attributes = [
        'name' => 'createUser',
        'description' => 'Creates a new user',
    ];

    public function type(): Type
    {
        return GraphQL::type('User');
    }

    public function args(): array
    {
        return [
            'input' => [
                'type' => GraphQL::type('CreateUserInput'),
                'description' => 'The input data for creating a user',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'input' => ['required', 'array'],
            'input.name' => ['required', 'string', 'max:250'],
            'input.email' => ['required', 'email', 'unique:users,email'],
        ];
    }

    public function resolve($root, array $args)
    {
        $createUserDTO = new CreateUserDTO($args['input']);

        $user = new User();
        $user->name = $createUserDTO->name;
        $user->email = $createUserDTO->email;
        $user->full_time_equivalent = 1.0;
        $user->save();

        return $user;
    }
}
