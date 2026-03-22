<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\SetTaskEstimate;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\InputType;

class SetTaskEstimateInputType extends InputType
{
    protected $attributes = [
        'name' => 'SetTaskEstimateInput',
        'description' => 'Input type for setting a task estimate',
    ];

    public function fields(): array
    {
        return [
            'estimate' => [
                'type' => Type::int(),
                'description' => 'The estimated time for the task, in minutes',
                'alias' => 'estimate_in_minutes',
            ],
        ];
    }
}
