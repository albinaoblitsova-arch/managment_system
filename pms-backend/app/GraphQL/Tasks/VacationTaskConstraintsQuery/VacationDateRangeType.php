<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\VacationTaskConstraintsQuery;

use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Type as GraphQLType;

class VacationDateRangeType extends GraphQLType
{
    protected $attributes = [
        'name' => 'VacationDateRange',
        'description' => 'A date range for vacation planning',
    ];

    public function fields(): array
    {
        return [
            'start_date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'Start date of a range, included',
            ],
            'end_date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'End date of a range, included',
            ],
            'type' => [
                'type' => GraphQL::type('VacationDateRangeTypeEnum'),
                'description' => 'Range type',
            ],
        ];
    }
}
