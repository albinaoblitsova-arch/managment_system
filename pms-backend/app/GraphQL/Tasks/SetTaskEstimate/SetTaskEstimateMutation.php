<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\SetTaskEstimate;

use App\Models\Task;
use App\Policies\AppPolicyManager;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class SetTaskEstimateMutation extends Mutation
{
    protected $attributes = [
        'name' => 'setTaskEstimate',
        'description' => 'Sets the time estimate for a task',
    ];

    public function type(): Type
    {
        return GraphQL::type('Task');
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'ID of the task to update',
            ],
            'input' => [
                'type' => GraphQL::type('SetTaskEstimateInput'),
                'description' => 'Input data for setting an estimate',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'input.estimate' => ['nullable', 'integer', 'min:0'],
        ];
    }

    public function resolve($root, array $args)
    {
        $input = $args['input'];
        /** @var Task $task */
        $task = Task::findOrFail((int)$args['id']);

        app(AppPolicyManager::class)->authorize('setEstimate', [$task]);

        $setTaskEstimateDTO = new SetTaskEstimateDTO($input);

        $task->estimate_in_minutes = $setTaskEstimateDTO->estimate_in_minutes;
        $task->save();

        return $task;
    }
}
