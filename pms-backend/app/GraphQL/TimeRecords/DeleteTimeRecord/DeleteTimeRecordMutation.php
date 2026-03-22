<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords\DeleteTimeRecord;

use App\Models\TimeRecord;
use App\Policies\AppPolicyManager;
use App\Rules\TimeRecordAccessible;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class DeleteTimeRecordMutation extends Mutation
{
    protected $attributes = [
        'name' => 'deleteTimeRecord',
        'description' => 'Deletes an existing time record',
    ];

    public function type(): Type
    {
        return GraphQL::type('DeleteTimeRecordResponse');
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The ID of the time record to delete',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', new TimeRecordAccessible()],
        ];
    }

    public function resolve($root, array $args)
    {
        $timeRecord = TimeRecord::findOrFail((int)$args['id']);
        app(AppPolicyManager::class)->authorize('delete', $timeRecord);

        $timeRecord->delete();

        return $timeRecord;
    }
}
