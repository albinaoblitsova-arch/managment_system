<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Guild;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run()
    {
        $guilds = Guild::all();

        User::factory(150)->make()->each(function ($user) use ($guilds) {
            $user->guild_id = $guilds->random()->id;
            $user->save();
        });

        User::factory()->createMany([
            ['name' => 'ClickBot'],
            ['name' => 'CronUser'],
            ['name' => 'Anna Lisovskaya'],
        ]);
    }
}
