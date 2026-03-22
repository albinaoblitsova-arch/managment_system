<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\QueryTasks;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class TaskFiltersInput extends InputType
{
    protected $attributes = [
        'name' => 'TaskFilters',
        'description' => 'Фильтры для задач',
    ];

    public function fields(): array
    {
        return [
            'project_id' => ['type' => Type::listOf(GraphQL::type('NumericString'))],
            'name' => ['type' => Type::string()],
            'description' => ['type' => Type::string()],
            'status' => ['type' => GraphQL::type('TaskStatusFilter')],
            'author_id' => ['type' => Type::listOf(GraphQL::type('NumericString'))],
            'due_date' => ['type' => GraphQL::type('DateFilter')],
            'start_date' => ['type' => GraphQL::type('DateFilter')],
            'estimate' => ['type' => GraphQL::type('IntFilter')],
            'assignee_id' => ['type' => Type::listOf(GraphQL::type('NumericString'))],
            'cf_people_salesman' => ['type' => Type::listOf(Type::string())],
            'cf_people_manager' => ['type' => Type::listOf(Type::string())],
            'cf_dropdown_task_type' => ['type' => GraphQL::type('CfDropdownTaskTypeFilter')],
        ];
    }
}
