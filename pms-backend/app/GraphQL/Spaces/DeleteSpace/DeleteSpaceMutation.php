<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces\DeleteSpace;

use App\Models\Space;
use App\Policies\AppPolicyManager;
use App\Rules\SpaceAccessible;
use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Mutation;

class DeleteSpaceMutation extends Mutation
{
    protected $attributes = [
        'name' => 'deleteSpace',
        'description' => 'Deletes a space',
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
                'description' => 'The id of the space to delete',
            ],
        ];
    }

    public function rules(array $args = []): array
    {
        return [
            'id' => ['required', new SpaceAccessible()],
        ];
    }

    public function resolve($root, array $args)
    {
        $space = Space::findOrFail((int)$args['id']);
        app(AppPolicyManager::class)->authorize('delete', $space);

        return $space->delete();
    }
}
