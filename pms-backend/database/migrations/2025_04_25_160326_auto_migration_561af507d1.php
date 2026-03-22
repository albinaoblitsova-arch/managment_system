<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration561af507d1 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "personal_access_token" varchar(250)');
        DB::statement('CREATE UNIQUE INDEX users__personal_access_token__unique ON "users" ("personal_access_token")');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP CONSTRAINT IF EXISTS users__personal_access_token__unique');
        DB::statement('DROP INDEX IF EXISTS users__personal_access_token__unique');
        DB::statement('ALTER TABLE "users" DROP COLUMN "personal_access_token"');
    }
}
