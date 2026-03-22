<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProjectMemberSeeder extends Seeder
{
    public function run()
    {
        $projectMembers = [];
        $users = User::all();
        $projects = Project::all();

        foreach ($projects as $project) {
            $memberCount = rand(2, 5);
            $projectMemberUsers = $users->random($memberCount);
            foreach ($projectMemberUsers as $user) {
                $projectMembers[] = [
                    'project_id' => $project->id,
                    'member_id' => $user->id,
                ];
            }
        }

        DB::table('project_members')->insert($projectMembers);
    }
}
