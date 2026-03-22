<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigrationD250f9a6ef extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "dead_at"');
        DB::statement('ALTER TABLE "users" DROP COLUMN "is_dead"');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "dead_at" timestamp(0) with time zone');
        DB::statement('ALTER TABLE "users" ADD COLUMN "is_dead" boolean NOT NULL');
    }
}
