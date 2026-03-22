<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class AutoMigrationB3810b0f0c extends Migration
{
    public function up(): void
    {
        DB::statement('UPDATE users SET avatar_url = null');
    }

    public function down(): void {}
}
