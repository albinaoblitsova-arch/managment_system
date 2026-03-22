<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords\UpdateTimeRecord;

use App\Models\TimeRecord;
use App\Policies\AppPolicyManager;
use App\Rules\DateScalarRule;
use App\Rules\TimeRecordAccessible;
use Carbon\Carbon;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class UpdateTimeRecordMutation extends Mutation
{
    protected $attributes = [
        'name' => 'updateTimeRecord',
        'description' => 'Updates an existing time record',
    ];

    public function type(): Type
    {
        return GraphQL::type('TimeRecord');
    }

    public function args(): array
    {
        return [
            'input' => [
                'type' => Type::nonNull(GraphQL::type('UpdateTimeRecordInput')),
                'description' => 'The input data for updating a time record',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'input' => ['required', 'array'],
            'input.id' => ['required', new TimeRecordAccessible()],
            'input.user_id' => ['sometimes', 'required', 'exists:users,id'],
            'input.date' => ['sometimes', 'required', new DateScalarRule()],
            'input.time_in_seconds' => ['required', 'integer', 'min:0', 'max:' . 24 * 60 * 60],
        ];
    }

    public function resolve($root, array $args)
    {
        $input = $args['input'];
        $timeRecord = TimeRecord::findOrFail((int)$input['id']);
        $date = isset($input['date']) ? new Carbon($input['date']) : $timeRecord->date;
        $userId = isset($input['user_id']) ? (int)$input['user_id'] : $timeRecord->user_id;
        app(AppPolicyManager::class)->authorize('update', [$timeRecord, $date, $userId]);

        $timeRecord->user_id = $userId;
        $timeRecord->date = $date;
        $timeRecord->time_in_seconds = $input['time_in_seconds'];
        $timeRecord->save();

        return $timeRecord;
    }
}
