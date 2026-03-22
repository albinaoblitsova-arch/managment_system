<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class UserTimeRecordType extends GraphQLType
{
    protected $attributes = [
        'name' => 'UserTimeRecord',
        'description' => 'A time record for a user',
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the time record',
            ],
            'user' => [
                'type' => Type::nonNull(GraphQL::type('User')),
                'description' => 'The user',
            ],
            'time_in_seconds' => [
                'type' => Type::nonNull(Type::int()),
                'description' => 'The time recorded by the user in seconds',
            ],
            'date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'The date of the time record',
            ],
        ];
    }
}
