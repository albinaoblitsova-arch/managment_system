<?php

declare(strict_types=1);

namespace App\GraphQL\Folders\CreateFolder;

use App\Models\Folder;
use App\Models\Space;
use App\Policies\AppPolicyManager;
use App\Rules\SpaceAccessible;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class CreateFolderMutation extends Mutation
{
    protected $attributes = [
        'name' => 'createFolder',
        'description' => 'Creates a new folder',
    ];

    public function type(): Type
    {
        return GraphQL::type('Folder');
    }

    public function args(): array
    {
        return [
            'input' => [
                'type' => GraphQL::type('CreateFolderInput'),
                'description' => 'The input data for creating a folder',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'input' => ['required', 'array'],
            'input.space_id' => ['required', new SpaceAccessible()],
            'input.name' => ['required', 'string', 'max:250'],
            'input.is_archived' => ['required', 'boolean'],
        ];
    }

    public function resolve($root, array $args)
    {
        $input = $args['input'];
        $space = Space::findOrFail((int)$input['space_id']);
        app(AppPolicyManager::class)->authorize('create', [Folder::class, $space]);

        $createFolderDTO = new CreateFolderDTO($input);

        $folder = new Folder();
        $folder->space_id = $createFolderDTO->space_id;
        $folder->name = $createFolderDTO->name;
        $folder->is_archived = $createFolderDTO->is_archived;
        $folder->save();

        return $folder;
    }
}
