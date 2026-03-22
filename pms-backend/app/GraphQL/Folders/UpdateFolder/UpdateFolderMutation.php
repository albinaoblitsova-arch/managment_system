<?php

declare(strict_types=1);

namespace App\GraphQL\Folders\UpdateFolder;

use App\Models\Folder;
use App\Policies\AppPolicyManager;
use App\Rules\FolderAccessible;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class UpdateFolderMutation extends Mutation
{
    protected $attributes = [
        'name' => 'updateFolder',
        'description' => 'Updates an existing folder',
    ];

    public function type(): Type
    {
        return GraphQL::type('Folder');
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the folder to update',
            ],
            'input' => [
                'type' => GraphQL::type('UpdateFolderInput'),
                'description' => 'The input data for updating a folder',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', new FolderAccessible()],
            'input' => ['required', 'array'],
            'input.name' => ['sometimes', 'required', 'string', 'max:250'],
            'input.is_archived' => ['sometimes', 'required', 'boolean'],
        ];
    }

    public function resolve($root, array $args)
    {
        $input = $args['input'];

        /** @var Folder $folder */
        $folder = Folder::findOrFail((int)$args['id']);
        app(AppPolicyManager::class)->authorize('update', $folder);

        $updateFolderDTO = new UpdateFolderDTO($input);
        foreach ($updateFolderDTO->toArray() as $field => $value) {
            $folder->{$field} = $value;
        }
        $folder->save();

        return $folder;
    }
}
