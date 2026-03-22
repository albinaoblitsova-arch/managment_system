<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateCommentsTable extends Migration
{
    public function up(): void
    {
        Schema::create('comments', function (Blueprint $table) {
            $table->bigInteger('id')->autoIncrement()->generatedAs();
            $table->string('clickup_id')->nullable()->unique();
            $table->foreignId('task_id')->constrained('tasks');
            $table->foreignId('author_id')->constrained('users');
            $table->text('text');
            $table->timestampTz('datetime');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('comments');
    }
}
