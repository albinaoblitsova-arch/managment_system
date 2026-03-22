<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Task;
use App\Models\TimeRecord;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TimeRecordSeeder extends Seeder
{
    public function run()
    {
        $tasks = Task::with(['project.members'])->get();
        $minTasks = (int)($tasks->count() * 0.40);
        $maxTasks = (int)($tasks->count() * 0.50);
        $randomTasksCount = rand($minTasks, $maxTasks);
        $randomTasks = $tasks->random($randomTasksCount);

        $timeRecords = [];

        $randomTasks->each(function ($task) use (&$timeRecords) {
            $timeRecordsCount = rand(0, 8);
            for ($j = 0; $j < $timeRecordsCount; ++$j) {
                $timeRecords[] = TimeRecord::factory()->raw([
                    'user_id' => $task->project->members->random()->id,
                    'task_id' => $task->id,
                    'date' => Carbon::today()->subDays($timeRecordsCount - $j),
                ]);
            }
        });
        foreach (array_chunk($timeRecords, 1000) as $chunk) {
            DB::table('time_records')->insert($chunk);
        }
    }
}
