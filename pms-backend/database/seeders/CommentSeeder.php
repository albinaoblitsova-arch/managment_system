<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Comment;
use App\Models\Task;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CommentSeeder extends Seeder
{
    public function run()
    {
        $tasks = Task::with(['project.members'])->get();
        $minTasks = (int)($tasks->count() * 0.40);
        $maxTasks = (int)($tasks->count() * 0.50);
        $randomTasksCount = rand($minTasks, $maxTasks);
        $randomTasks = $tasks->random($randomTasksCount);

        $newComments = [];

        foreach ($randomTasks as $task) {
            $commentsCount = rand(1, 5);
            for ($j = 0; $j < $commentsCount; ++$j) {
                $newComments[] = Comment::factory()->raw([
                    'task_id' => $task->id,
                    'author_id' => $task->project->members->random()->id,
                ]);
            }
        }

        foreach (array_chunk($newComments, 1000) as $chunk) {
            DB::table('comments')->insert($chunk);
        }
    }
}
