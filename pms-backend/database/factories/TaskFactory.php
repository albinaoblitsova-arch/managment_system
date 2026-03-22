<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\CustomFields\CfDropdownClientNovelty;
use App\Enums\CustomFields\CfDropdownDepartment;
use App\Enums\CustomFields\CfDropdownFailReason;
use App\Enums\CustomFields\CfDropdownOkrType;
use App\Enums\CustomFields\CfDropdownOrigin;
use App\Enums\CustomFields\CfDropdownOutcome;
use App\Enums\CustomFields\CfDropdownProjectNovelty;
use App\Enums\CustomFields\CfDropdownProjectType;
use App\Enums\CustomFields\CfDropdownScope;
use App\Enums\CustomFields\CfDropdownSource;
use App\Enums\CustomFields\CfDropdownTaskType;
use App\Enums\TaskStatus;
use App\Enums\TaskType;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TaskFactory extends Factory
{
    protected $model = Task::class;

    public function definition(): array
    {
        $createdAt = $this->faker->dateTimeThisYear();

        return [
            'clickup_id' => $this->faker->unique()->uuid,
            'parent_clickup_id' => $this->faker->optional()->uuid,
            'weeek_id' => $this->faker->boolean ? null : $this->faker->unique()->numberBetween(1, 1_000_000),
            'parent_weeek_id' => $this->faker->unique()->randomNumber(9),
            'project_id' => Project::factory(),
            'parent_id' => null,
            'name' => $this->faker->sentence,
            'description' => $this->faker->paragraph,
            'status' => $this->faker->randomElement(TaskStatus::cases()),
            'created_at' => $createdAt,
            'updated_at' => $createdAt,
            'author_id' => User::factory(),
            'due_date' => $this->faker->dateTimeBetween('now', '+1 year'),
            'start_date' => $this->faker->dateTimeBetween('-1 month', 'now'),
            'estimate_in_minutes' => $this->faker->numberBetween(1, 24) * 30,
            'downloaded_from_weeek_at' => $this->faker->dateTimeThisYear(),
            'access_to_comments_was_denied' => $this->faker->boolean,
            'cf_dropdown_client_novelty' => $this->faker->randomElement(CfDropdownClientNovelty::cases()),
            'cf_dropdown_fail_reason' => $this->faker->randomElement(CfDropdownFailReason::cases()),
            'cf_dropdown_outcome' => $this->faker->randomElement(CfDropdownOutcome::cases()),
            'cf_dropdown_project_novelty' => $this->faker->randomElement(CfDropdownProjectNovelty::cases()),
            'cf_dropdown_project_type' => $this->faker->randomElement(CfDropdownProjectType::cases()),
            'cf_dropdown_source' => $this->faker->randomElement(CfDropdownSource::cases()),
            'cf_people_salesman' => [],
            'cf_relation_list_contacts' => $this->faker->words(3, true),
            'cf_money_amount' => $this->faker->randomFloat(2, 100, 10000),
            'cf_dropdown_department' => $this->faker->randomElement(CfDropdownDepartment::cases()),
            'cf_email_email' => $this->faker->email,
            'cf_phone_phone' => $this->faker->phoneNumber,
            'cf_short_text_position' => $this->faker->jobTitle,
            'cf_short_text_telegram' => $this->faker->userName,
            'cf_short_text_full_name' => $this->faker->name,
            'cf_file_cv' => $this->faker->url,
            'cf_file_portfolio' => $this->faker->url,
            'cf_url_test_task_description' => $this->faker->url,
            'cf_long_text_hr_question_1' => $this->faker->paragraph,
            'cf_long_text_hr_question_2' => $this->faker->paragraph,
            'cf_long_text_hr_question_3' => $this->faker->paragraph,
            'cf_url_calculation' => $this->faker->url,
            'cf_url_cost' => $this->faker->url,
            'cf_url_feature_set' => $this->faker->url,
            'cf_dropdown_origin' => $this->faker->randomElement(CfDropdownOrigin::cases()),
            'cf_dropdown_scope' => $this->faker->randomElement(CfDropdownScope::cases()),
            'cf_dropdown_task_type' => $this->faker->randomElement(CfDropdownTaskType::cases()),
            'cf_number_initial_estimate' => $this->faker->numberBetween(1, 100),
            'cf_number_release' => $this->faker->numberBetween(1, 10),
            'cf_people_manager' => [],
            'cf_dropdown_okr_type' => $this->faker->randomElement(CfDropdownOkrType::cases()),
            'comments_synchronized_at' => $this->faker->dateTimeThisYear,
            'is_bug_on_prod' => $this->faker->boolean(20),
            'type' => TaskType::REGULAR,
        ];
    }
}
