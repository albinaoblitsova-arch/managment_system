<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\VacationTaskConstraintsQuery;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class VacationTaskConstraintsType extends GraphQLType
{
    protected $attributes = [
        'name' => 'VacationTaskConstraints',
        'description' => 'Current constraints on vacation tasks. All date ranges outside ranges are banned.',
    ];

    public function fields(): array
    {
        return [
            'user' => [
                'type' => GraphQL::type('User'),
                'description' => 'User the constraints are applied to',
            ],
            'days_left_this_year' => [
                'type' => GraphQL::type('Int'),
                'description' => 'Remainder of user\s undistributed vacation days for the current year',
            ],
            'days_left_next_year' => [
                'type' => GraphQL::type('Int'),
                'description' => 'Remainder of user\s undistributed vacation days for the next year',
            ],
            'permissions' => [
                'type' => Type::listOf(GraphQL::type('VacationTaskPermissionEnum')),
                'description' => 'A list of special permissions granted to the current user',
            ],
            'ranges' => [
                'type' => Type::listOf(GraphQL::type('VacationDateRange')),
                'description' => 'A list of typed date ranges',
            ],
            'vacation_days_remaining_in_months_this_year' => [
                'type' => Type::listOf(GraphQL::type('VacationDaysRemainingInMonth')),
                'description' => '
                    A list of available vacation days remaining in every month of this year.
                    If null, per-month restrictions do not apply to this year, or to this user.
                ',
            ],
            'vacation_days_remaining_in_months_next_year' => [
                'type' => Type::listOf(GraphQL::type('VacationDaysRemainingInMonth')),
                'description' => '
                    A list of available vacation days remaining in every month of next year.
                    If null, per-month restrictions do not apply to next year, or to this user.
                ',
            ],
            'disallowed_statuses' => [
                'type' => Type::listOf(Type::nonNull(Type::string())),
                'description' => 'Statuses current user is not allowed to set',
            ],
        ];
    }
}
