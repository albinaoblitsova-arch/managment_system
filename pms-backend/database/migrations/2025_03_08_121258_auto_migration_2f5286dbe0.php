<?php

declare(strict_types=1);

use Carbon\Carbon;
use Illuminate\Database\Migrations\Migration;

class AutoMigration2f5286dbe0 extends Migration
{
    public function up(): void
    {
        $user = DB::table('users')->where('name', 'Anna Lisovskaya')->first();

        $userId = $user?->id;
        if ($userId === null) {
            $userId = DB::table('users')->insertGetId([
                'name' => 'Anna Lisovskaya',
                'email' => 'lsx@feip.dev',
                'google_token_validated_at' => new Carbon(),
                'google_token_expires_at' => new Carbon(),
                'is_alien' => false,
                'is_team_lead' => false,
            ]);
        }

        DB::statement("ALTER TABLE \"settings\" ADD COLUMN \"responsible_vacations_user_id\" bigint NOT NULL DEFAULT {$userId}");
        DB::statement('ALTER TABLE "settings" ALTER COLUMN "responsible_vacations_user_id" DROP DEFAULT');
        DB::statement('
            ALTER TABLE "settings"
            ADD CONSTRAINT settings__responsible_vacations_user_id__fk
            FOREIGN KEY ("responsible_vacations_user_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE settings DROP CONSTRAINT settings__responsible_vacations_user_id__fk');
        DB::statement('ALTER TABLE "settings" DROP COLUMN "responsible_vacations_user_id"');
    }
}
