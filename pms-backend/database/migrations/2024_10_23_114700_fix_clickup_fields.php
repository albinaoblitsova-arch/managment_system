<?php

declare(strict_types=1);

use Feip\DBAL\Database;
use Illuminate\Database\Migrations\Migration;

class FixClickupFields extends Migration
{
    public function up(): void
    {
        $db = app(Database::class);

        $clickupUserIdToDbUserId = [];
        foreach ($db->fetchRows('SELECT id, clickup_id FROM users', []) as $row) {
            $clickupUserIdToDbUserId[$row['clickup_id']] = $row['id'];
        }

        foreach (['cf_people_salesman', 'cf_people_manager'] as $fieldName) {
            $rows = $db->fetchRows("SELECT id, {$fieldName} FROM tasks WHERE {$fieldName} IS NOT NULL AND {$fieldName} <> '[]'", []);
            foreach ($rows as $row) {
                $clickupOrDbUserIds = json_decode($row[$fieldName], true, 512, JSON_THROW_ON_ERROR);
                if (!is_array($clickupOrDbUserIds)) {
                    $clickupOrDbUserIds = [];
                }

                $dbUserIds = [];
                foreach ($clickupOrDbUserIds as $clickupOrDbUserId) {
                    $clickupOrDbUserId = (int)$clickupOrDbUserId;
                    if (isset($clickupUserIdToDbUserId[$clickupOrDbUserId])) {
                        $dbUserIds[] = $clickupUserIdToDbUserId[$clickupOrDbUserId];
                    } else {
                        $dbUserIds[] = $clickupOrDbUserId;
                    }
                }

                $db->update('tasks', [$fieldName => json_encode($dbUserIds, JSON_THROW_ON_ERROR)], 'id = ?', [$row['id']]);
            }
        }
    }

    public function down(): void {}
}
