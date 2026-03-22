<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class AutoMigration903a0a8c29 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "avatar_url_updated_at" timestamp(0) with time zone');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "avatar_url_updated_at"');
    }
}
