<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TaskSeeder extends Seeder
{
    public function run()
    {
        $allUsers = User::all();

        Project::with('members')->chunk(100, function ($projects) use ($allUsers) {
            $tasks = [];

            $projects = $this->selectRandomSample($projects);

            foreach ($projects as $project) {
                $tasksCount = 75;
                $allowedStatuses = $project->allowedTaskStatuses;

                for ($i = 0; $i < $tasksCount; ++$i) {
                    $tasks[] = Task::factory()->raw([
                        'project_id' => $project->id,
                        'author_id' => $allUsers->random()->id,
                        'status' => $allowedStatuses[array_rand($allowedStatuses)],
                        'cf_people_salesman' => json_encode($allUsers->random(rand(1, 5))->pluck('id')->toArray()),
                        'cf_people_manager' => json_encode($allUsers->random(rand(1, 5))->pluck('id')->toArray()),
                        'name' => 'Task ' . $project->id . '-' . $i . '-' . Str::random(5),
                    ]);
                }
            }

            foreach (array_chunk($tasks, 1000) as $chunk) {
                DB::table('tasks')->insert($chunk);
            }
        });

        Task::whereNull('parent_id')->with('project.members')->chunk(1000, function ($parentTasks) use ($allUsers) {
            $subtasks = [];

            $parentTasks = $this->selectRandomSample($parentTasks);

            foreach ($parentTasks as $parentTask) {
                $subtasksCount = rand(1, 3);
                for ($i = 0; $i < $subtasksCount; ++$i) {
                    $subtasks[] = Task::factory()->raw([
                        'project_id' => $parentTask->project_id,
                        'parent_id' => $parentTask->id,
                        'author_id' => $parentTask->project->members->random()->id,
                        'status' => $parentTask->status,
                        'cf_people_salesman' => json_encode($allUsers->random(rand(1, 3))->pluck('id')->toArray()),
                        'cf_people_manager' => json_encode($allUsers->random(rand(1, 3))->pluck('id')->toArray()),
                        'name' => 'Subtask ' . $parentTask->id . '-' . $i . '-' . Str::random(5),
                    ]);
                }
            }

            foreach (array_chunk($subtasks, 1000) as $chunk) {
                DB::table('tasks')->insert($chunk);
            }
        });
    }

    private function selectRandomSample($entity): Collection
    {
        $sampleSize = max(1, (int)($entity->count() * 0.12));
        return $entity->random($sampleSize);
    }
}
