<?php

declare(strict_types=1);

namespace App\GraphQL\Projects\UpdateProject;

use App\Models\Project;
use App\Policies\AppPolicyManager;
use App\Rules\ProjectAccessible;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class UpdateProjectMutation extends Mutation
{
    protected $attributes = [
        'name' => 'updateProject',
        'description' => 'Updates an existing project',
    ];

    public function type(): Type
    {
        return GraphQL::type('Project');
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the project to update',
            ],
            'input' => [
                'type' => GraphQL::type('UpdateProjectInput'),
                'description' => 'The input data for updating a project',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', new ProjectAccessible()],
            'input' => ['required', 'array'],
            'input.name' => ['sometimes', 'required', 'string', 'max:250'],
            'input.description' => ['nullable', 'string', 'max:65535'],
            'input.is_archived' => ['sometimes', 'required', 'boolean'],
            'input.is_private' => ['sometimes', 'required', 'boolean'],
        ];
    }

    public function resolve($root, array $args)
    {
        /** @var Project $project */
        $project = Project::findOrFail((int)$args['id']);
        app(AppPolicyManager::class)->authorize('update', $project);

        $updateProjectDTO = new UpdateProjectDTO($args['input']);
        foreach ($updateProjectDTO->toArray() as $field => $value) {
            $project->{$field} = $value;
        }
        $project->save();

        return $project;
    }
}
