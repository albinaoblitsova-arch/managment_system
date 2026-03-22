<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\QueryTasks;

use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class TaskSortInput extends InputType
{
    protected $attributes = [
        'name' => 'TaskSort',
        'description' => 'Sorting options for tasks',
    ];

    public function fields(): array
    {
        return [
            'due_date' => [
                'type' => GraphQL::type('SortDirection'),
                'description' => 'Sort by due date',
            ],
        ];
    }
}
