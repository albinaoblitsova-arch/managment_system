<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigrationF920d9a2f5 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "is_eligible_for_vacation" boolean NOT NULL DEFAULT true');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "is_eligible_for_vacation" DROP DEFAULT');
        DB::statement('ALTER TABLE "users" ADD COLUMN "is_production_worker" boolean NOT NULL DEFAULT true');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "is_production_worker" DROP DEFAULT');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "is_eligible_for_vacation"');
        DB::statement('ALTER TABLE "users" DROP COLUMN "is_production_worker"');
    }
}
