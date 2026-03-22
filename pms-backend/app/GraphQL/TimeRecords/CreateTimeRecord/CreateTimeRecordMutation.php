<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords\CreateTimeRecord;

use App\Models\Task;
use App\Models\TimeRecord;
use App\Models\User;
use App\Policies\AppPolicyManager;
use App\Rules\DateScalarRule;
use App\Rules\TaskAccessible;
use Carbon\Carbon;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class CreateTimeRecordMutation extends Mutation
{
    protected $attributes = [
        'name' => 'createTimeRecord',
        'description' => 'Creates a new time record',
    ];

    public function type(): Type
    {
        return GraphQL::type('TimeRecord');
    }

    public function args(): array
    {
        return [
            'input' => [
                'type' => GraphQL::type('CreateTimeRecordInput'),
                'description' => 'The input data for creating a time record',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'input' => ['required', 'array'],
            'input.task_id' => ['required', new TaskAccessible()],
            'input.user_id' => ['sometimes', 'required', 'exists:users,id'],
            'input.date' => ['required', new DateScalarRule()],
            'input.time_in_seconds' => ['required', 'integer', 'min:0', 'max:' . 24 * 60 * 60],
        ];
    }

    public function resolve($root, array $args)
    {
        /** @var User $user */
        $user = Auth::user();

        $input = $args['input'];
        $task = Task::findOrFail((int)$input['task_id']);
        $date = new Carbon($input['date']);
        $userId = isset($input['user_id']) ? (int)$input['user_id'] : $user->id;
        app(AppPolicyManager::class)->authorize('create', [TimeRecord::class, $task, $date, $userId]);

        $timeRecord = new TimeRecord();
        $timeRecord->task_id = $task->id;
        $timeRecord->user_id = $userId;
        $timeRecord->date = $date;
        $timeRecord->time_in_seconds = $input['time_in_seconds'];
        $timeRecord->save();

        return $timeRecord;
    }
}
