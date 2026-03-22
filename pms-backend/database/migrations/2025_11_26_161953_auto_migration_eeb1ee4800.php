<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigrationEeb1ee4800 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "current_employment_start_date" date');
        DB::statement('ALTER TABLE "users" DROP COLUMN "current_employment_started_at"');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "current_employment_started_at" timestamp(0) with time zone');
        DB::statement('ALTER TABLE "users" DROP COLUMN "current_employment_start_date"');
    }
}
