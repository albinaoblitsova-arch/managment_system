<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration0eaedc7130 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "tasks" ADD COLUMN "is_bug_on_prod" boolean NOT NULL DEFAULT false');
        DB::statement('ALTER TABLE "tasks" ALTER COLUMN "is_bug_on_prod" DROP DEFAULT');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "tasks" DROP COLUMN "is_bug_on_prod"');
    }
}
