<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration3e1ee4f9ab extends Migration
{
    public function up(): void
    {
        DB::statement('CREATE INDEX tasks__type__index ON "tasks" ("type")');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX tasks__type__index');
    }
}
