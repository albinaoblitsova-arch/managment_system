<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\TaskAssignee;
use DB;
use Illuminate\Database\Seeder;

class UserTaskOrderSeeder extends Seeder
{
    public function run()
    {
        $userIdToTaskAssigneeRows = TaskAssignee::query()->get()->groupBy('user_id');

        $rows = [];
        foreach ($userIdToTaskAssigneeRows as $userId => $taskAssigneeRows) {
            foreach ($taskAssigneeRows->random(1, $taskAssigneeRows->count(), true) as $index => $taskAssigneeRow) {
                $rows[] = [
                    'user_id' => $userId,
                    'task_id' => $taskAssigneeRow->task_id,
                    'position' => $index + 1,
                ];
            }
        }
        DB::table('user_task_orders')->insert($rows);
    }
}
