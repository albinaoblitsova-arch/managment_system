<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\SetTaskInitialEstimate;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class SetTaskInitialEstimateInputType extends InputType
{
    protected $attributes = [
        'name' => 'SetTaskInitialEstimateInput',
        'description' => 'Input type for setting a task\'s initial estimate',
    ];

    public function fields(): array
    {
        return [
            'cf_number_initial_estimate' => [
                'type' => Type::string(),
                'description' => 'Custom field: Initial estimate',
            ],
        ];
    }
}
