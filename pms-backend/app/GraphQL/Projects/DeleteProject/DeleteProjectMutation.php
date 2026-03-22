<?php

declare(strict_types=1);

namespace App\GraphQL\Projects\DeleteProject;

use App\Models\Project;
use App\Policies\AppPolicyManager;
use App\Rules\ProjectAccessible;
use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Mutation;

class DeleteProjectMutation extends Mutation
{
    protected $attributes = [
        'name' => 'deleteProject',
        'description' => 'Deletes a project',
    ];

    public function type(): Type
    {
        return Type::boolean();
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the project to delete',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', new ProjectAccessible()],
        ];
    }

    public function resolve($root, array $args)
    {
        $project = Project::findOrFail((int)$args['id']);
        app(AppPolicyManager::class)->authorize('delete', $project);

        return $project->delete();
    }
}
