<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Project;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProjectTaskOrderSeeder extends Seeder
{
    public function run()
    {
        Project::with('tasks')->chunk(50, function ($projects) {
            $projectTaskOrders = [];
            foreach ($projects as $project) {
                $taskIds = $project->tasks->pluck('id')->toArray();
                if ($taskIds !== []) {
                    $randomTaskIds = array_rand($taskIds, min((int)(count($taskIds) / 2), count($taskIds)));
                    foreach ($randomTaskIds as $index => $taskId) {
                        $projectTaskOrders[] = [
                            'project_id' => $project->id,
                            'task_id' => $taskIds[$taskId],
                            'position' => $index + 1,
                        ];
                    }
                }
            }

            foreach (array_chunk($projectTaskOrders, 1000) as $chunk) {
                DB::table('project_task_orders')->insert($chunk);
            }
        });
    }
}
