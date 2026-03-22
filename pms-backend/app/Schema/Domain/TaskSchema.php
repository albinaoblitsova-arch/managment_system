<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use App\Enums\TaskType;
use App\Schema\UserSchema;
use Feip\LaravelMigrationGenerator\Fields\BooleanField;
use Feip\LaravelMigrationGenerator\Fields\Datetime\TimestampField;
use Feip\LaravelMigrationGenerator\Fields\EnumField;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int64Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

class TaskSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('clickup_id')->unique()->optional(),
            StringField::new('parent_clickup_id')->optional()->index(),
            Int64Field::new('weeek_id')->optional()->unique(),
            Int64Field::new('parent_weeek_id')->optional()->index(),
            ManyToOneField::new(ProjectSchema::class),
            ManyToOneField::new(TaskSchema::class, 'parent')->optional()->index(),
            TextField::new('name'),
            TextField::new('description')->optional(),
            StringField::new('status')->index(),
            TimestampField::new('created_at'),
            TimestampField::new('updated_at'),
            ManyToOneField::new(UserSchema::class, 'author'),
            TimestampField::new('due_date')->optional(),
            TimestampField::new('start_date')->optional(),
            Int64Field::new('estimate_in_minutes')->optional(),
            EnumField::new('type', TaskType::class),

            TextField::new('cf_dropdown_client_novelty')->optional(),
            TextField::new('cf_dropdown_fail_reason')->optional(),
            TextField::new('cf_dropdown_outcome')->optional(),
            TextField::new('cf_dropdown_project_novelty')->optional(),
            TextField::new('cf_dropdown_project_type')->optional(),
            TextField::new('cf_dropdown_source')->optional(),
            TextField::new('cf_people_salesman')->optional(),
            TextField::new('cf_relation_list_contacts')->optional(),

            TextField::new('cf_money_amount')->optional(),

            TextField::new('cf_dropdown_department')->optional(),

            TextField::new('cf_email_email')->optional(),
            TextField::new('cf_phone_phone')->optional(),
            TextField::new('cf_short_text_position')->optional(),
            TextField::new('cf_short_text_telegram')->optional(),
            TextField::new('cf_short_text_full_name')->optional(),
            TextField::new('cf_file_cv')->optional(),
            TextField::new('cf_file_portfolio')->optional(),
            TextField::new('cf_url_test_task_description')->optional(),

            TextField::new('cf_long_text_hr_question_1')->optional(),
            TextField::new('cf_long_text_hr_question_2')->optional(),
            TextField::new('cf_long_text_hr_question_3')->optional(),

            TextField::new('cf_url_calculation')->optional(),
            TextField::new('cf_url_cost')->optional(),
            TextField::new('cf_url_feature_set')->optional(),

            TextField::new('cf_dropdown_origin')->optional(),
            TextField::new('cf_dropdown_scope')->optional(),
            TextField::new('cf_dropdown_task_type')->optional(),

            TextField::new('cf_number_initial_estimate')->optional(),
            TextField::new('cf_number_release')->optional(),
            TextField::new('cf_people_manager')->optional(),

            TextField::new('cf_dropdown_okr_type')->optional(),

            TimestampField::new('comments_synchronized_at')->optional(),
            TimestampField::new('deleted_at')->optional(),
            BooleanField::new('access_to_comments_was_denied'),

            TimestampField::new('downloaded_from_weeek_at')->optional(),

            BooleanField::new('is_bug_on_prod'),
        ]);
        $model->index(['type']);
        $model->disableTimestampFields();
    }
}
