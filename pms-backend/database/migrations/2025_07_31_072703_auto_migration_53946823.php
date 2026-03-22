<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration53946823 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "is_dead" boolean NOT NULL DEFAULT false');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "is_dead" DROP DEFAULT');
        DB::statement('ALTER TABLE "users" ADD COLUMN "dead_at" timestamp(0) with time zone');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "is_dead"');
        DB::statement('ALTER TABLE "users" DROP COLUMN "dead_at"');
    }
}
