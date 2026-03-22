<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Services;

final class SpaceTestService
{
    public function makeCreateSpaceParameters(array $spaceData): array
    {
        $fields = implode("\n", array_keys($spaceData));
        return [
            'query' => "
                mutation createSpace(\$input: CreateSpaceInput!) {
                    createSpace(input: \$input) {
                        id
                        {$fields}
                    }
                }
            ",
            'variables' => [
                'input' => $spaceData,
            ],
        ];
    }

    public function makeUpdateSpaceParameters(int|string $spaceId, array $updateData): array
    {
        $fields = implode("\n", array_keys($updateData));
        return [
            'query' => "
                mutation updateSpace(\$id: NumericString!, \$input: UpdateSpaceInput!) {
                    updateSpace(id: \$id, input: \$input) {
                        id
                        {$fields}
                    }
                }
            ",
            'variables' => [
                'id' => (string)$spaceId,
                'input' => $updateData,
            ],
        ];
    }

    public function makeDeleteSpaceParameters(int|string $spaceId): array
    {
        return [
            'query' => '
                mutation deleteSpace($id: NumericString!) {
                    deleteSpace(id: $id)
                }
            ',
            'variables' => [
                'id' => (string)$spaceId,
            ],
        ];
    }
}
