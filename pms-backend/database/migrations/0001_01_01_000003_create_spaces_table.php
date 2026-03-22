<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateSpacesTable extends Migration
{
    public function up(): void
    {
        Schema::create('spaces', function (Blueprint $table) {
            $table->bigInteger('id')->autoIncrement()->generatedAs();
            $table->string('clickup_id')->nullable()->unique();
            $table->string('name');
            $table->boolean('is_private');
            $table->boolean('is_archived');
            $table->timestampTz('folders_synchronized_at')->nullable();
            $table->timestampTz('lists_synchronized_at')->nullable();
            $table->softDeletesTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('spaces');
    }
}
