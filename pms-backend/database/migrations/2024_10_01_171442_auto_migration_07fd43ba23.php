<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration07fd43ba23 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "tasks" DROP CONSTRAINT IF EXISTS tasks__parent_weeek_id__unique');
        DB::statement('DROP INDEX IF EXISTS tasks__parent_weeek_id__unique');
        DB::statement('CREATE UNIQUE INDEX comments__clickup_id__unique ON "comments" ("clickup_id")');
        DB::statement('CREATE INDEX tasks__parent_clickup_id__index ON "tasks" ("parent_clickup_id")');
        DB::statement('CREATE INDEX tasks__parent_weeek_id__index ON "tasks" ("parent_weeek_id")');
        DB::statement('CREATE INDEX tasks__parent_id__index ON "tasks" ("parent_id")');
        DB::statement('CREATE INDEX tasks__status__index ON "tasks" ("status")');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "comments" DROP CONSTRAINT IF EXISTS comments__clickup_id__unique');
        DB::statement('DROP INDEX IF EXISTS comments__clickup_id__unique');
        DB::statement('DROP INDEX tasks__parent_clickup_id__index');
        DB::statement('DROP INDEX tasks__parent_weeek_id__index');
        DB::statement('DROP INDEX tasks__parent_id__index');
        DB::statement('DROP INDEX tasks__status__index');
        DB::statement('CREATE UNIQUE INDEX tasks__parent_weeek_id__unique ON "tasks" ("parent_weeek_id")');
    }
}
