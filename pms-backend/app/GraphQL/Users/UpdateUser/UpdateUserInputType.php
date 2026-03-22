<?php

declare(strict_types=1);

namespace App\GraphQL\Users\UpdateUser;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class UpdateUserInputType extends InputType
{
    protected $attributes = [
        'name' => 'UpdateUserInput',
        'description' => 'Input type for updating a user',
    ];

    public function fields(): array
    {
        return [
            'name' => [
                'type' => Type::string(),
                'description' => 'The name of the user',
            ],
            'email' => [
                'type' => Type::string(),
                'description' => 'The email of the user',
            ],
        ];
    }
}
