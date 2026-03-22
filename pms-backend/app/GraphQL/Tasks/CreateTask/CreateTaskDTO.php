<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\CreateTask;

use App\Enums\TaskType;
use App\GraphQL\Common\Attributes\NumericStringCast;
use App\GraphQL\Common\BaseDTO;
use Carbon\Carbon;

class CreateTaskDTO extends BaseDTO
{
    #[NumericStringCast]
    public int $project_id;

    #[NumericStringCast]
    public ?int $parent_id = null;

    public string $name;
    public ?string $description = null;
    public string $status;
    public int $author_id;
    public Carbon|string|null $due_date = null;
    public Carbon|string|null $start_date = null;
    public ?int $estimate_in_minutes = null;
    public ?string $cf_dropdown_client_novelty = null;
    public ?string $cf_dropdown_fail_reason = null;
    public ?string $cf_dropdown_outcome = null;
    public ?string $cf_dropdown_project_novelty = null;
    public ?string $cf_dropdown_project_type = null;
    public ?string $cf_dropdown_source = null;
    public ?array $cf_people_salesman = null;
    public ?string $cf_money_amount = null;
    public ?string $cf_dropdown_department = null;
    public ?string $cf_email_email = null;
    public ?string $cf_phone_phone = null;
    public ?string $cf_short_text_position = null;
    public ?string $cf_short_text_telegram = null;
    public ?string $cf_short_text_full_name = null;
    public ?string $cf_url_test_task_description = null;
    public ?string $cf_url_calculation = null;
    public ?string $cf_url_cost = null;
    public ?string $cf_url_feature_set = null;
    public ?string $cf_dropdown_origin = null;
    public ?string $cf_dropdown_scope = null;
    public ?string $cf_dropdown_task_type = null;
    public ?string $cf_number_initial_estimate = null;
    public ?string $cf_number_release = null;
    public ?array $cf_people_manager = null;
    public ?string $cf_dropdown_okr_type = null;
    public bool $is_bug_on_prod;
    public TaskType $type;
}
