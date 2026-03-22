<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Space;
use Illuminate\Database\Seeder;

class SpaceSeeder extends Seeder
{
    public function run()
    {
        $spaceNames = ['Administration', 'FEIP', 'Projects', 'Production', 'Templates'];

        foreach ($spaceNames as $name) {
            Space::factory()->create([
                'name' => $name,
                'is_private' => false,
            ]);
        }
    }
}
