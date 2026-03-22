<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigrationA70e27b6bc extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "tasks" ADD COLUMN "type" integer NOT NULL DEFAULT 0');
        DB::statement('ALTER TABLE "tasks" ALTER COLUMN "type" DROP DEFAULT');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "tasks" DROP COLUMN "type"');
    }
}
