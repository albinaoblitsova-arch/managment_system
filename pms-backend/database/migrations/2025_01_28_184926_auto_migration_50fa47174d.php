<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration50fa47174d extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "projects" ADD COLUMN "description" text');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "projects" DROP COLUMN "description"');
    }
}
