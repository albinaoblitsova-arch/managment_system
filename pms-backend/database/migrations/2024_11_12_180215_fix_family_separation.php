<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::update('
            UPDATE tasks
            SET project_id = parents.project_id
            FROM tasks AS parents
            WHERE parents.id = tasks.parent_id
              AND parents.project_id <> tasks.project_id
        ');
    }

    public function down(): void {}
};
