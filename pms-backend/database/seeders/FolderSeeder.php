<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Folder;
use App\Models\Space;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FolderSeeder extends Seeder
{
    public function run()
    {
        $spaces = Space::all();
        $newFolders = [];
        foreach ($spaces as $space) {
            for ($i = 0; $i++ < 130;) {
                $newFolders[] = Folder::factory()->raw([
                    'space_id' => $space->id,
                ]);
            }
        }
        DB::table('folders')->insert($newFolders);
    }
}
