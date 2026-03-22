<?php

declare(strict_types=1);

namespace App\GraphQL\Users\AddUserToProject;

use App\Models\Project;
use App\Models\User;
use App\Policies\AppPolicyManager;
use App\Rules\ProjectAccessible;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class AddUserToProjectMutation extends Mutation
{
    protected $attributes = [
        'name' => 'addUserToProject',
        'description' => 'Adds a user to a project',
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
                'description' => 'The ID of the user to add to the project',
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
        app(AppPolicyManager::class)->authorize('addUser', $project);

        $user = User::findOrFail((int)$args['user_id']);

        $project->members()->syncWithoutDetaching([$user->id]);

        return $project->fresh();
    }
}
