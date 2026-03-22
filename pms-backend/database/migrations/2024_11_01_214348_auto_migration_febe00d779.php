<?php

declare(strict_types=1);

use Carbon\Carbon;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class AutoMigrationFebe00d779 extends Migration
{
    public function up(): void
    {
        $nowString = Carbon::now()->format('Y-m-d H:i:sP');
        DB::statement("ALTER TABLE users ADD COLUMN google_token_validated_at timestamp(0) with time zone NOT NULL DEFAULT timestamptz(0) '{$nowString}'");
        DB::statement('ALTER TABLE users ALTER COLUMN google_token_validated_at DROP DEFAULT');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE "users" DROP COLUMN "google_token_validated_at"');
    }
}
