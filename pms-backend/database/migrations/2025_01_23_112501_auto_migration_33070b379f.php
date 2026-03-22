<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration33070b379f extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "google_token_expires_at" timestamp(0) with time zone NOT NULL DEFAULT now()');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "google_token_expires_at" DROP DEFAULT');
        DB::statement('ALTER TABLE "users" ADD COLUMN "deactivated_at" timestamp(0) with time zone');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "google_token_expires_at"');
        DB::statement('ALTER TABLE "users" DROP COLUMN "deactivated_at"');
    }
}
