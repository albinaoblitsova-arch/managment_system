<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProjectSeeder extends Seeder
{
    public function run()
    {
        $projects = [];

        $spaces = Space::all();

        foreach ($spaces as $space) {
            $folders = Folder::withoutGlobalScopes()->where('space_id', $space->id)->get();
            foreach ($folders as $folder) {
                $projectNames = $this->getProjectNamesForSpace($space->name);
                foreach ($projectNames as $projectName) {
                    $projects[] = Project::factory()->raw([
                        'folder_id' => $folder->id,
                        'space_id' => $space->id,
                        'name' => $projectName,
                    ]);
                }
            }
        }

        DB::table('projects')->insert($projects);
    }

    private function getProjectNamesForSpace($spaceName)
    {
        switch ($spaceName) {
            case 'Administration':
                return ['Deals', 'Payments'];
            case 'FEIP':
                return ['OKR', 'Vacations'];
            case 'Projects':
                return ['Some Project'];
            case 'Production':
                return ['DA Hiring', 'DA Presale', 'Dev Presale', 'MRNT - IS | TM', 'TMGA - Web | TM 2023'];
            case 'Templates':
                return ['HR - Adaptation Templates', 'HR - Onboarding Templates'];
            default:
                return ['Default Project'];
        }
    }
}
