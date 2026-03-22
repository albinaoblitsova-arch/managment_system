<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration26ed87ff4c extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "gender" integer');
        DB::statement('ALTER TABLE "users" ADD COLUMN "is_team_lead" boolean NOT NULL DEFAULT false');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "is_team_lead" DROP DEFAULT');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "gender"');
        DB::statement('ALTER TABLE "users" DROP COLUMN "is_team_lead"');
    }
}
