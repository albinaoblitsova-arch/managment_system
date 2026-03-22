<?php

declare(strict_types=1);

namespace App\GraphQL\Users\RemoveUserFromProject;

use App\Models\Project;
use App\Models\User;
use App\Policies\AppPolicyManager;
use App\Rules\ProjectAccessible;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class RemoveUserFromProjectMutation extends Mutation
{
    protected $attributes = [
        'name' => 'removeUserFromProject',
        'description' => 'Removes a user from a project',
    ];

    public function type(): Type
    {
        return GraphQL::type('Project');
    }

    public function args(): array
    {
        return [
            'project_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The ID of the project',
            ],
            'user_id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The ID of the user to remove from the project',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'project_id' => ['required', new ProjectAccessible()],
            'user_id' => ['required', 'exists:users,id'],
        ];
    }

    public function resolve($root, array $args)
    {
        /** @var Project $project */
        $project = Project::findOrFail((int)$args['project_id']);
        $userToRemove = User::findOrFail((int)$args['user_id']);

        app(AppPolicyManager::class)->authorize('removeUser', [$project, $userToRemove]);

        $project->members()->detach($userToRemove->id);

        return $project->fresh();
    }
}
