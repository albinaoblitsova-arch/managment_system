<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Ramsey\Uuid\Uuid;

class UpdateUserPersonalAccessToken extends Migration
{
    public function up(): void
    {
        $users = DB::table('users')
            ->whereNull('personal_access_token')
            ->get();

        foreach ($users as $user) {
            DB::table('users')
                ->where('id', $user->id)
                ->update([
                    'personal_access_token' => Uuid::uuid4()->toString(),
                ]);
        }
    }

    public function down(): void {}
}
