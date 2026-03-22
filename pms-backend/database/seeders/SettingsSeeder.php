<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Project;
use App\Models\Settings;
use App\Models\Space;
use App\Models\User;
use App\Models\Vacations\VacationLock;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SettingsSeeder extends Seeder
{
    public function run()
    {
        $project = Project::withoutGlobalScopes()->where('name', 'Office Troubles')->first();
        $users = User::limit(5)->get();

        if ($project === null) {
            $space = Space::withoutGlobalScopes()->where('name', 'Administration')->first();
            if ($space === null) {
                $space = DB::table('spaces')->insertGetId([
                    'name' => 'Administration',
                    'is_private' => false,
                    'is_archived' => false,
                ]);
            }

            $project = Project::create([
                'name' => 'Office Troubles',
                'is_private' => true,
                'is_archived' => false,
                'access_to_clickup_tasks_was_denied' => false,
                'space_id' => $space->id,
            ]);

            $projectMemberUsers = $users;
            foreach ($projectMemberUsers as $user) {
                $projectMembers = [];

                $projectMembers[] = [
                    'project_id' => $project->id,
                    'member_id' => $user->id,
                ];

                DB::table('project_members')->insert($projectMembers);
            }
        }

        $serviceUser = User::where('name', 'ClickBot')->firstOrFail();
        $cronUser = User::where('name', 'CronUser')->firstOrFail();
        $responsibleVacationsUser = User::where('name', 'Anna Lisovskaya')->firstOrFail();
        $settings = new Settings([
            'project_id' => $project->id,
            'service_user_id' => $serviceUser->id,
            'cron_user_id' => $cronUser->id,
            'responsible_vacations_user_id' => $responsibleVacationsUser->id,
        ]);
        $settings->save();

        $vacationsLock = new VacationLock();
        $vacationsLock->name = VacationLock::CHECK_CONSTRAINTS_LOCK_NAME;
        $vacationsLock->save();
    }
}
