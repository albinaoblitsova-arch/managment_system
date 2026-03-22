<?php

declare(strict_types=1);

namespace App\GraphQL\Users\CreateUser;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class CreateUserInputType extends InputType
{
    protected $attributes = [
        'name' => 'CreateUserInput',
        'description' => 'Input type for creating a new user',
    ];

    public function fields(): array
    {
        return [
            'name' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The name of the user',
            ],
            'email' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The email of the user',
            ],
        ];
    }
}
