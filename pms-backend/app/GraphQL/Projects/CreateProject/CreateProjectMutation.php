<?php

declare(strict_types=1);

namespace App\GraphQL\Projects\CreateProject;

use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use App\Models\User;
use App\Policies\AppPolicyManager;
use App\Rules\FolderAccessible;
use App\Rules\SpaceAccessible;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class CreateProjectMutation extends Mutation
{
    protected $attributes = [
        'name' => 'createProject',
        'description' => 'Creates a new project',
    ];

    public function type(): Type
    {
        return GraphQL::type('Project');
    }

    public function args(): array
    {
        return [
            'input' => [
                'type' => GraphQL::type('CreateProjectInput'),
                'description' => 'The input data for creating a project',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'input' => [
                'required',
                'array',
                function ($attribute, $value, $fail) {
                    if (isset($value['folder_id'], $value['space_id'])) {
                        $fail('Только одно из полей folder_id или space_id должно быть заполнено');
                    }
                    if (!isset($value['folder_id']) && !isset($value['space_id'])) {
                        $fail('Одно из полей folder_id или space_id должно быть заполнено');
                    }
                },
            ],
            'input.folder_id' => ['nullable', new FolderAccessible()],
            'input.space_id' => ['nullable', new SpaceAccessible()],
            'input.name' => ['required', 'string', 'max:250'],
            'input.is_archived' => ['required', 'boolean'],
            'input.is_private' => ['required', 'boolean'],
        ];
    }

    public function resolve($root, array $args)
    {
        $input = $args['input'];
        $spaceId = isset($input['space_id']) ? (int)$input['space_id'] : null;
        $folderId = isset($input['folder_id']) ? (int)$input['folder_id'] : null;

        $folder = ($folderId === null) ? null : Folder::findOrFail($folderId);
        $space = ($folder === null) ? Space::findOrFail($spaceId) : $folder->space;

        app(AppPolicyManager::class)->authorize('create', [Project::class, $space]);

        /** @var User $user */
        $user = Auth::user();

        $createProjectDTO = new CreateProjectDTO($input);

        $project = new Project();
        $project->space_id = $space->id;
        $project->folder_id = $folderId;
        $project->name = $createProjectDTO->name;
        $project->is_archived = $createProjectDTO->is_archived;
        $project->is_private = $createProjectDTO->is_private;
        $project->access_to_clickup_tasks_was_denied = false;
        $project->save();

        $project->members()->attach([$user->id]);

        return $project;
    }
}
