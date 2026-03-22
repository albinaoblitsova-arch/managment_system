<?php

declare(strict_types=1);

use Feip\DBAL\Database;
use Illuminate\Database\Migrations\Migration;

class ConvertStringToNumericArray extends Migration
{
    public function up(): void
    {
        $db = app(Database::class);

        foreach (['cf_people_salesman', 'cf_people_manager'] as $fieldName) {
            $rows = $db->fetchRows("SELECT id, {$fieldName} FROM tasks WHERE {$fieldName} IS NOT NULL AND {$fieldName} <> '[]'", []);
            foreach ($rows as $row) {
                $stringArray = json_decode($row[$fieldName], true, 512, JSON_THROW_ON_ERROR);
                if (!is_array($stringArray)) {
                    $stringArray = [];
                }

                $numericArray = array_map('intval', $stringArray);

                $db->update('tasks', [$fieldName => json_encode($numericArray, JSON_THROW_ON_ERROR)], 'id = ?', [$row['id']]);
            }
        }
    }

    public function down(): void {}
}
