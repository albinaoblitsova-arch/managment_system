<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords\QueryTimeRecords;

use App\Models\TimeRecord;
use App\Rules\DateScalarRule;
use App\Rules\UserAccessible;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Query;

class UserDailyTimeRecordsQuery extends Query
{
    protected $attributes = [
        'name' => 'userDailyTimeRecords',
        'description' => 'Returns time records for a user grouped by projects for a specific date',
    ];

    public function type(): Type
    {
        return Type::listOf(GraphQL::type('ProjectTimeRecords'));
    }

    public function args(): array
    {
        return [
            'user_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The ID of the user to view time records for',
            ],
            'date' => [
                'type' => Type::nonNull(GraphQL::type('Date')),
                'description' => 'The date to filter time records by',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'user_id' => ['required', new UserAccessible()],
            'date' => ['required', new DateScalarRule()],
        ];
    }

    public function resolve($root, array $args)
    {
        $userId = $args['user_id'];
        $date = $args['date'];

        $timeRecords = TimeRecord::query()
            ->with(['task.project'])
            ->where('user_id', $userId)
            ->where('date', $date)
            ->get();

        $projectIdToProject = [];
        $projectIdToRecords = [];

        foreach ($timeRecords as $timeRecord) {
            $project = $timeRecord->task->project;
            $projectId = (string)$project->id;

            $projectIdToProject[$projectId] = $project;

            $projectIdToRecords[$projectId][] = [
                'task' => $timeRecord->task,
                'time_record' => $timeRecord,
            ];
        }

        $result = [];
        foreach ($projectIdToRecords as $projectId => $records) {
            $result[] = [
                'project' => $projectIdToProject[$projectId],
                'time_records' => $records,
            ];
        }

        return $result;
    }
}
