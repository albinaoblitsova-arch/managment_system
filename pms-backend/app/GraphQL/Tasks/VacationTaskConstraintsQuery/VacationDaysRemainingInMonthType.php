<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\VacationTaskConstraintsQuery;

use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class VacationDaysRemainingInMonthType extends GraphQLType
{
    protected $attributes = [
        'name' => 'VacationDaysRemainingInMonth',
        'description' => 'Vacation days remaining available in the month',
    ];

    public function fields(): array
    {
        return [
            'month' => [
                'type' => GraphQL::type('Int'),
                'description' => 'Number of the month (1-12)',
            ],
            'total_days' => [
                'type' => GraphQL::type('Int'),
                'description' => 'Number of total days available',
            ],
            'remaining_days' => [
                'type' => GraphQL::type('Int'),
                'description' => 'Number of remaining days available',
            ],
        ];
    }
}
