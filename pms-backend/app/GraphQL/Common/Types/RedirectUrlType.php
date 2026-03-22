<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Types;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Type as GraphQLType;

class RedirectUrlType extends GraphQLType
{
    protected $attributes = [
        'name' => 'RedirectUrl',
        'description' => 'A type representing a URL for redirection',
    ];

    public function fields(): array
    {
        return [
            'redirect_url' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The URL to redirect the user',
            ],
        ];
    }
}
