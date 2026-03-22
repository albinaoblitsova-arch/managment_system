<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\UpdateTask;

use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\InputType;

class UpdateTaskInputType extends InputType
{
    protected $attributes = [
        'name' => 'UpdateTaskInput',
        'description' => 'Input type for updating a task',
    ];

    public function fields(): array
    {
        return [
            'project_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'The ID of the project this task belongs to',
            ],
            'parent_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'The ID of the parent task',
            ],
            'name' => [
                'type' => Type::string(),
                'description' => 'The name of the task',
            ],
            'description' => [
                'type' => Type::string(),
                'description' => 'The description of the task',
            ],
            'status' => [
                'type' => Type::string(),
                'description' => 'The status of the task',
            ],
            'due_date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'The due date of the task',
            ],
            'start_date' => [
                'type' => GraphQL::type('Date'),
                'description' => 'The start date of the task',
            ],
            'estimate' => [
                'type' => Type::int(),
                'description' => 'The estimated time for the task, in minutes',
                'alias' => 'estimate_in_minutes',
            ],
            'cf_dropdown_client_novelty' => [
                'type' => GraphQL::type('CfDropdownClientNoveltyEnum'),
                'description' => 'Custom field: Client novelty',
            ],
            'cf_dropdown_fail_reason' => [
                'type' => GraphQL::type('CfDropdownFailReasonEnum'),
                'description' => 'Custom field: Fail reason',
            ],
            'cf_dropdown_outcome' => [
                'type' => GraphQL::type('CfDropdownOutcomeEnum'),
                'description' => 'Custom field: Outcome',
            ],
            'cf_dropdown_project_novelty' => [
                'type' => GraphQL::type('CfDropdownProjectNoveltyEnum'),
                'description' => 'Custom field: Project novelty',
            ],
            'cf_dropdown_project_type' => [
                'type' => GraphQL::type('CfDropdownProjectTypeEnum'),
                'description' => 'Custom field: Project type',
            ],
            'cf_dropdown_source' => [
                'type' => GraphQL::type('CfDropdownSourceEnum'),
                'description' => 'Custom field: Source',
            ],
            'cf_people_salesman' => [
                'type' => Type::string(),
                'description' => 'Custom field: List of salesman user IDs',
            ],
            'cf_money_amount' => [
                'type' => Type::string(),
                'description' => 'Custom field: Amount',
            ],
            'cf_dropdown_department' => [
                'type' => GraphQL::type('CfDropdownDepartmentEnum'),
                'description' => 'Custom field: Department',
            ],
            'cf_email_email' => [
                'type' => Type::string(),
                'description' => 'Custom field: Email',
            ],
            'cf_phone_phone' => [
                'type' => Type::string(),
                'description' => 'Custom field: Phone',
            ],
            'cf_short_text_position' => [
                'type' => Type::string(),
                'description' => 'Custom field: Position',
            ],
            'cf_short_text_telegram' => [
                'type' => Type::string(),
                'description' => 'Custom field: Telegram',
            ],
            'cf_short_text_full_name' => [
                'type' => Type::string(),
                'description' => 'Custom field: Full name',
            ],
            'cf_url_test_task_description' => [
                'type' => Type::string(),
                'description' => 'Custom field: Test task description URL',
            ],
            'cf_url_calculation' => [
                'type' => Type::string(),
                'description' => 'Custom field: Calculation URL',
            ],
            'cf_url_cost' => [
                'type' => Type::string(),
                'description' => 'Custom field: Cost URL',
            ],
            'cf_url_feature_set' => [
                'type' => Type::string(),
                'description' => 'Custom field: Feature set URL',
            ],
            'cf_dropdown_origin' => [
                'type' => GraphQL::type('CfDropdownOriginEnum'),
                'description' => 'Custom field: Origin',
            ],
            'cf_dropdown_scope' => [
                'type' => GraphQL::type('CfDropdownScopeEnum'),
                'description' => 'Custom field: Scope',
            ],
            'cf_dropdown_task_type' => [
                'type' => GraphQL::type(Type::string()),
                'description' => 'Custom field: Task type',
            ],
            'cf_number_initial_estimate' => [
                'type' => Type::string(),
                'description' => 'Custom field: Initial estimate',
            ],
            'cf_number_release' => [
                'type' => Type::string(),
                'description' => 'Custom field: Release',
            ],
            'cf_people_manager' => [
                'type' => Type::string(),
                'description' => 'Custom field: List of manager user IDs',
            ],
            'cf_dropdown_okr_type' => [
                'type' => GraphQL::type('CfDropdownOkrTypeEnum'),
                'description' => 'Custom field: OKR type',
            ],
            'update_children_status' => [
                'type' => Type::boolean(),
                'description' => 'Whether to update status of child tasks',
                'defaultValue' => false,
            ],
            'is_bug_on_prod' => [
                'type' => Type::boolean(),
                'description' => 'Whether the task describes a bug in production environment',
            ],
        ];
    }
}
