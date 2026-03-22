<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common;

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
use App\Rules\DateScalarRule;
use App\Rules\ProjectAccessible;
use App\Rules\TaskAccessible;
use Illuminate\Validation\Rules\Enum;

final class TaskValidationRules
{
    public static function getBaseRules(string $prefix): array
    {
        return array_merge(
            [$prefix => ['required', 'array']],
            self::getCommonFieldRules($prefix, false)
        );
    }

    public static function getUpdateRules(string $prefix): array
    {
        return array_merge(
            [
                'id' => ['required', new TaskAccessible()],
                $prefix => ['required', 'array'],
            ],
            self::getCommonFieldRules($prefix, true),
            ["{$prefix}.update_children_status" => ['boolean']]
        );
    }

    private static function getCommonFieldRules(string $prefix, bool $isUpdate): array
    {
        $projectRule = $isUpdate ? ['sometimes', new ProjectAccessible()] : ['required', new ProjectAccessible()];
        $nameRule = $isUpdate ? ['sometimes', 'string', 'max:250'] : ['required', 'string', 'max:250'];
        $statusRule = $isUpdate ? ['sometimes', 'string', new Enum(TaskStatus::class)] : ['required', 'string', new Enum(TaskStatus::class)];

        return [
            "{$prefix}.project_id" => $projectRule,
            "{$prefix}.parent_id" => ['nullable', new TaskAccessible()],
            "{$prefix}.name" => $nameRule,
            "{$prefix}.description" => ['nullable', 'string'],
            "{$prefix}.status" => $statusRule,
            "{$prefix}.due_date" => ['nullable', new DateScalarRule()],
            "{$prefix}.start_date" => ['nullable', new DateScalarRule()],
            "{$prefix}.estimate" => ['nullable', 'integer', 'min:0'],
            "{$prefix}.cf_dropdown_client_novelty" => ['nullable', 'string', new Enum(CfDropdownClientNovelty::class)],
            "{$prefix}.cf_dropdown_fail_reason" => ['nullable', 'string', new Enum(CfDropdownFailReason::class)],
            "{$prefix}.cf_dropdown_outcome" => ['nullable', 'string', new Enum(CfDropdownOutcome::class)],
            "{$prefix}.cf_dropdown_project_novelty" => ['nullable', 'string', new Enum(CfDropdownProjectNovelty::class)],
            "{$prefix}.cf_dropdown_project_type" => ['nullable', 'string', new Enum(CfDropdownProjectType::class)],
            "{$prefix}.cf_dropdown_scope" => ['nullable', 'string', new Enum(CfDropdownScope::class)],
            "{$prefix}.cf_dropdown_source" => ['nullable', 'string', new Enum(CfDropdownSource::class)],
            "{$prefix}.cf_people_salesman" => ['nullable', 'json'],
            "{$prefix}.cf_people_manager" => ['nullable', 'json'],
            "{$prefix}.cf_money_amount" => ['nullable', 'string'],
            "{$prefix}.cf_dropdown_department" => ['nullable', 'string', new Enum(CfDropdownDepartment::class)],
            "{$prefix}.cf_email_email" => ['nullable', 'email'],
            "{$prefix}.cf_phone_phone" => ['nullable', 'string'],
            "{$prefix}.cf_short_text_position" => ['nullable', 'string'],
            "{$prefix}.cf_short_text_telegram" => ['nullable', 'string'],
            "{$prefix}.cf_short_text_full_name" => ['nullable', 'string'],
            "{$prefix}.cf_url_test_task_description" => ['nullable', 'url'],
            "{$prefix}.cf_url_calculation" => ['nullable', 'url'],
            "{$prefix}.cf_url_cost" => ['nullable', 'url'],
            "{$prefix}.cf_url_feature_set" => ['nullable', 'url'],
            "{$prefix}.cf_dropdown_origin" => ['nullable', 'string', new Enum(CfDropdownOrigin::class)],
            "{$prefix}.cf_dropdown_task_type" => ['nullable', 'string', new Enum(CfDropdownTaskType::class)],
            "{$prefix}.cf_number_initial_estimate" => ['nullable', 'numeric'],
            "{$prefix}.cf_number_release" => ['nullable', 'numeric'],
            "{$prefix}.cf_dropdown_okr_type" => ['nullable', 'string', new Enum(CfDropdownOkrType::class)],
        ];
    }
}
