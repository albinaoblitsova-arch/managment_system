<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Project;
use Illuminate\Database\Seeder;

class TaskAssigneeSeeder extends Seeder
{
    public function run()
    {
        Project::with(['tasks', 'members'])->get()->each(function ($project) {
            $project->tasks->each(function ($task) use ($project) {
                $taskUsersCount = min($project->members->count(), rand(1, 3));
                $taskUsers = $project->members->random($taskUsersCount);
                $assigneeIds = $taskUsers->pluck('id');
                $task->assignees()->attach($assigneeIds);
            });
        });
    }
}
