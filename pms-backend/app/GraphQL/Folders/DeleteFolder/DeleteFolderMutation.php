<?php

declare(strict_types=1);

namespace App\GraphQL\Folders\DeleteFolder;

use App\Models\Folder;
use App\Policies\AppPolicyManager;
use App\Rules\FolderAccessible;
use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Mutation;

class DeleteFolderMutation extends Mutation
{
    protected $attributes = [
        'name' => 'deleteFolder',
        'description' => 'Deletes a folder',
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
                'description' => 'The id of the folder to delete',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', new FolderAccessible()],
        ];
    }

    public function resolve($root, array $args)
    {
        $folder = Folder::findOrFail((int)$args['id']);
        app(AppPolicyManager::class)->authorize('delete', $folder);

        return $folder->delete();
    }
}
