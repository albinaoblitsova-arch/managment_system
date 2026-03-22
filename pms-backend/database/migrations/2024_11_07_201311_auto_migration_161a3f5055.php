<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration161a3f5055 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "google_refresh_token" text');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "google_refresh_token"');
    }
}
