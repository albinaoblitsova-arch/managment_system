<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration6a3af39e7e extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ALTER COLUMN "avatar_url" SET DATA TYPE text');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "google_token" SET DATA TYPE text');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" ALTER COLUMN "google_token" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "avatar_url" SET DATA TYPE varchar(250)');
    }
}
