<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateProjectsTable extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->bigInteger('id')->autoIncrement()->generatedAs();
            $table->string('clickup_id')->nullable()->unique();
            $table->unsignedBigInteger('weeek_id')->nullable()->unique();
            $table->foreignId('folder_id')->nullable()->constrained('folders');
            $table->foreignId('space_id')->constrained('spaces');
            $table->string('name');
            $table->boolean('is_archived');
            $table->boolean('is_private');
            $table->timestampTz('members_synchronized_at')->nullable();
            $table->timestampTz('clickup_tasks_synchronized_at')->nullable();
            $table->timestampTz('weeek_tasks_downloaded_at')->nullable();
            $table->boolean('access_to_clickup_tasks_was_denied');
            $table->timestampTz('archived_clickup_tasks_synchronized_at')->nullable();
            $table->softDeletesTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
}
