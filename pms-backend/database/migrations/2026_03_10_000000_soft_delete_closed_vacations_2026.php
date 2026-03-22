<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class SoftDeleteClosedVacations2026 extends Migration
{
    public function up(): void
    {
        $vacationsProject = DB::table('projects')
            ->where('name', 'Vacations')
            ->first();

        if ($vacationsProject === null) {
            return;
        }

        $parentIds = DB::table('tasks')
            ->whereNull('deleted_at')
            ->where('project_id', $vacationsProject->id)
            ->where('status', 'CLOSED')
            ->where('start_date', '>=', '2026-01-01')
            ->pluck('id');

        if ($parentIds->isEmpty()) {
            return;
        }

        $childIds = DB::table('tasks')
            ->whereNull('deleted_at')
            ->whereIn('parent_id', $parentIds)
            ->pluck('id');

        $allTaskIds = $parentIds->merge($childIds);

        $tasksWithTimeRecords = DB::table('time_records')
            ->whereIn('task_id', $allTaskIds)
            ->pluck('task_id')
            ->unique();

        if ($tasksWithTimeRecords->isNotEmpty()) {
            $details = $tasksWithTimeRecords
                ->map(fn ($id) => "task_id={$id}")
                ->implode(', ');

            throw new RuntimeException(
                "Cannot soft-delete closed vacation tasks: time records found for [{$details}]. "
                . 'Please review and handle these tasks manually before running this migration.'
            );
        }

        $now = Carbon::now();

        DB::table('tasks')
            ->whereIn('id', $allTaskIds)
            ->update(['deleted_at' => $now]);
    }

    public function down(): void {}
}
