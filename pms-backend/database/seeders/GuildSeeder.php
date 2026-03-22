<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Guild;
use Illuminate\Database\Seeder;

class GuildSeeder extends Seeder
{
    public function run()
    {
        Guild::factory(5)->create();
    }
}
