<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces\UpdateSpace;

use App\Models\Space;
use App\Policies\AppPolicyManager;
use App\Rules\SpaceAccessible;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class UpdateSpaceMutation extends Mutation
{
    protected $attributes = [
        'name' => 'updateSpace',
        'description' => 'Updates an existing space',
    ];

    public function type(): Type
    {
        return GraphQL::type('Space');
    }

    public function args(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the space to update',
            ],
            'input' => [
                'type' => GraphQL::type('UpdateSpaceInput'),
                'description' => 'The input data for updating a space',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', new SpaceAccessible()],
            'input' => ['required', 'array'],
            'input.name' => ['sometimes', 'required', 'string', 'max:250'],
            'input.is_private' => ['sometimes', 'required', 'boolean'],
            'input.is_archived' => ['sometimes', 'required', 'boolean'],
        ];
    }

    public function resolve($root, array $args)
    {
        /** @var Space $space */
        $space = Space::findOrFail((int)$args['id']);
        app(AppPolicyManager::class)->authorize('update', $space);

        $updateSpaceDTO = new UpdateSpaceDTO($args['input']);
        foreach ($updateSpaceDTO->toArray() as $field => $value) {
            $space->{$field} = $value;
        }
        $space->save();

        return $space;
    }
}
