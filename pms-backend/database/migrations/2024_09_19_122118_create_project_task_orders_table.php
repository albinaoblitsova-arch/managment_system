<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateProjectTaskOrdersTable extends Migration
{
    public function up(): void
    {
        Schema::create('project_task_orders', function (Blueprint $table) {
            $table->bigInteger('id')->autoIncrement()->generatedAs();
            $table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
            $table->foreignId('task_id')->constrained('tasks')->onDelete('cascade');
            $table->integer('position');

            $table->unique(['project_id', 'task_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_task_orders');
    }
}
