<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Services;

final class UserTestService
{
    public function makeUpdateUserParameters(int $userId, array $updateData): array
    {
        return [
            'query' => '
                mutation updateUser($id: NumericString!, $input: UpdateUserInput!) {
                    updateUser(id: $id, input: $input) {
                        id
                        name
                        email
                    }
                }
            ',
            'variables' => [
                'id' => (string)$userId,
                'input' => $updateData,
            ],
        ];
    }

    public function makeDeleteUserParameters(string $userId): array
    {
        return [
            'query' => '
                mutation deleteUser($id: NumericString!) {
                    deleteUser(id: $id)
                }
            ',
            'variables' => [
                'id' => $userId,
            ],
        ];
    }
}
