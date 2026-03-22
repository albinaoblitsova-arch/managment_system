<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces\CreateSpace;

use App\Models\Space;
use App\Policies\AppPolicyManager;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class CreateSpaceMutation extends Mutation
{
    protected $attributes = [
        'name' => 'createSpace',
        'description' => 'Creates a new space',
    ];

    public function type(): Type
    {
        return GraphQL::type('Space');
    }

    public function args(): array
    {
        return [
            'input' => [
                'type' => GraphQL::type('CreateSpaceInput'),
                'description' => 'The input data for creating a space',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'input' => ['required', 'array'],
            'input.name' => ['required', 'string', 'max:250'],
            'input.is_private' => ['required', 'boolean'],
            'input.is_archived' => ['required', 'boolean'],
        ];
    }

    public function resolve($root, array $args)
    {
        app(AppPolicyManager::class)->authorize('create', Space::class);

        $createSpaceDTO = new CreateSpaceDTO($args['input']);

        $space = new Space();
        $space->name = $createSpaceDTO->name;
        $space->is_private = $createSpaceDTO->is_private;
        $space->is_archived = $createSpaceDTO->is_archived;
        $space->save();

        return $space;
    }
}
