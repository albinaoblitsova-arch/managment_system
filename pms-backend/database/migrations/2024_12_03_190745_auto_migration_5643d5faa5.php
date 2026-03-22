<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration5643d5faa5 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE "users" ADD COLUMN "is_alien" boolean NOT NULL DEFAULT false');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "is_alien" DROP DEFAULT');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "is_alien"');
    }
}
