<?php

declare(strict_types=1);

use Carbon\Carbon;
use Illuminate\Database\Migrations\Migration;

class AutoMigration1ef06ff86a extends Migration
{
    public function up(): void
    {
        $user = DB::table('users')->where('name', 'CronUser')->first();

        $userId = $user?->id;
        if ($userId === null) {
            $userId = DB::table('users')->insertGetId([
                'name' => 'CronUser',
                'email' => 'CronUser@feip.dev',
                'google_token_validated_at' => Carbon::now(),
                'google_token_expires_at' => Carbon::now(),
                'is_alien' => false,
            ]);
        }

        DB::statement("ALTER TABLE \"settings\" ADD COLUMN \"cron_user_id\" bigint NOT NULL DEFAULT {$userId}");
        DB::statement('ALTER TABLE "settings" ALTER COLUMN "cron_user_id" DROP DEFAULT');
        DB::statement('
            ALTER TABLE "settings"
            ADD CONSTRAINT settings__cron_user_id__fk
            FOREIGN KEY ("cron_user_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE settings DROP CONSTRAINT settings__cron_user_id__fk');
        DB::statement('ALTER TABLE "settings" DROP COLUMN "cron_user_id"');
    }
}
