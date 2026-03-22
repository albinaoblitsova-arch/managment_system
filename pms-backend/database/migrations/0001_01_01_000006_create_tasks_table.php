<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateTasksTable extends Migration
{
    public function up()
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->bigInteger('id')->autoIncrement()->generatedAs();
            $table->string('clickup_id')->nullable()->unique();
            $table->string('parent_clickup_id')->nullable();
            $table->unsignedBigInteger('weeek_id')->nullable()->unique();
            $table->unsignedBigInteger('parent_weeek_id')->nullable()->unique();
            $table->foreignId('project_id')->constrained('projects');
            $table->foreignId('parent_id')->nullable()->constrained('tasks');
            $table->text('name');
            $table->text('description')->nullable();
            $table->string('status');
            $table->foreignId('author_id')->constrained('users');
            $table->timestampTz('due_date')->nullable();
            $table->timestampTz('start_date')->nullable();
            $table->bigInteger('estimate_in_minutes')->nullable();
            $table->timestampTz('downloaded_from_weeek_at')->nullable();
            $table->boolean('access_to_comments_was_denied');
            $table->text('cf_dropdown_client_novelty')->nullable();
            $table->text('cf_dropdown_fail_reason')->nullable();
            $table->text('cf_dropdown_outcome')->nullable();
            $table->text('cf_dropdown_project_novelty')->nullable();
            $table->text('cf_dropdown_project_type')->nullable();
            $table->text('cf_dropdown_source')->nullable();
            $table->text('cf_people_salesman')->nullable();
            $table->text('cf_relation_list_contacts')->nullable();
            $table->text('cf_money_amount')->nullable();
            $table->text('cf_dropdown_department')->nullable();
            $table->text('cf_email_email')->nullable();
            $table->text('cf_phone_phone')->nullable();
            $table->text('cf_short_text_position')->nullable();
            $table->text('cf_short_text_telegram')->nullable();
            $table->text('cf_short_text_full_name')->nullable();
            $table->text('cf_file_cv')->nullable();
            $table->text('cf_file_portfolio')->nullable();
            $table->text('cf_url_test_task_description')->nullable();
            $table->text('cf_long_text_hr_question_1')->nullable();
            $table->text('cf_long_text_hr_question_2')->nullable();
            $table->text('cf_long_text_hr_question_3')->nullable();
            $table->text('cf_url_calculation')->nullable();
            $table->text('cf_url_cost')->nullable();
            $table->text('cf_url_feature_set')->nullable();
            $table->text('cf_dropdown_origin')->nullable();
            $table->text('cf_dropdown_scope')->nullable();
            $table->text('cf_dropdown_task_type')->nullable();
            $table->text('cf_number_initial_estimate')->nullable();
            $table->text('cf_number_release')->nullable();
            $table->text('cf_people_manager')->nullable();
            $table->text('cf_dropdown_okr_type')->nullable();
            $table->timestampTz('comments_synchronized_at')->nullable();
            $table->timestampTz('created_at');
            $table->timestampTz('updated_at');
        });
    }

    public function down()
    {
        Schema::dropIfExists('tasks');
    }
}
