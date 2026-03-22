<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\SetTaskInitialEstimate;

use App\Models\Task;
use App\Policies\AppPolicyManager;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class SetTaskInitialEstimateMutation extends Mutation
{
    protected $attributes = [
        'name' => 'setTaskInitialEstimate',
        'description' => 'Sets the initial time estimate for a task',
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
                'type' => GraphQL::type('SetTaskInitialEstimateInput'),
                'description' => 'Input data for setting an initial estimate',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'input.cf_number_initial_estimate' => ['nullable', 'numeric'],
        ];
    }

    public function resolve($root, array $args)
    {
        $input = $args['input'];
        /** @var Task $task */
        $task = Task::findOrFail((int)$args['id']);

        app(AppPolicyManager::class)->authorize('setInitialEstimate', [$task]);

        $setTaskInitialEstimateDTO = new SetTaskInitialEstimateDTO($input);

        $task->cf_number_initial_estimate = $setTaskInitialEstimateDTO->cf_number_initial_estimate;
        $task->save();

        return $task;
    }
}
