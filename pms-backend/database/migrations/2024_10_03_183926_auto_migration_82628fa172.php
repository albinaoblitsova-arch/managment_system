<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class AutoMigration82628fa172 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "avatar_url" varchar(250)');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "avatar_url"');
    }
}
