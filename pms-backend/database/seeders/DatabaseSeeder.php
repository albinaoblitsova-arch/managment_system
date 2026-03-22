<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        $clickBotUser = User::where('name', 'ClickBot')->firstOrFail();
        Auth::loginUsingId($clickBotUser->id);
        $this->clearDatabase();

        $this->call([
            GuildSeeder::class,
            UserSeeder::class,
            SpaceSeeder::class,
            FolderSeeder::class,
            ProjectSeeder::class,
            ProjectMemberSeeder::class,
            TaskSeeder::class,
            TaskAssigneeSeeder::class,
            TimeRecordSeeder::class,
            CommentSeeder::class,
            ProjectTaskOrderSeeder::class,
            UserTaskOrderSeeder::class,
            SettingsSeeder::class,
        ]);
    }

    private function clearDatabase(): void
    {
        foreach (Schema::getConnection()->getSchemaBuilder()->getTableListing() as $table) {
            if ($table !== 'migrations') {
                DB::statement("ALTER TABLE {$table} DISABLE TRIGGER USER");
                DB::statement("TRUNCATE {$table} RESTART IDENTITY CASCADE");
                DB::statement("ALTER TABLE {$table} ENABLE TRIGGER USER");
            }
        }
    }
}
