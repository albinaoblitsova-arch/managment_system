<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Services;

final class FolderTestService
{
    public function makeFoldersQueryParameters(int $requestedPageCount): array
    {
        return [
            'query' => '
                query($count: Int!) {
                    folders(first: $count) {
                        data {
                            id
                            name
                            is_archived
                            space {
                                id
                                name
                                is_private
                            }
                        }
                        paginatorInfo {
                            total
                            currentPage
                        }
                    }
                }
            ',
            'variables' => [
                'count' => $requestedPageCount,
            ],
        ];
    }

    public function makeCreateFolderParameters(int|string $spaceId, string $name, bool $isArchived = false): array
    {
        return [
            'query' => '
                mutation createFolder($input: CreateFolderInput!) {
                    createFolder(input: $input) {
                        id
                        space_id
                        name
                        is_archived
                    }
                }
            ',
            'variables' => [
                'input' => [
                    'space_id' => (string)$spaceId,
                    'name' => $name,
                    'is_archived' => $isArchived,
                ],
            ],
        ];
    }

    public function makeUpdateFolderParameters(int|string $folderId, ?string $name = null, ?bool $isArchived = null): array
    {
        $input = [];
        $fields = [];
        if ($name !== null) {
            $input['name'] = $name;
            $fields[] = 'name';
        }
        if ($isArchived !== null) {
            $input['is_archived'] = $isArchived;
            $fields[] = 'is_archived';
        }
        $fieldsString = implode("\n", $fields);

        return [
            'query' => "
                mutation updateFolder(\$id: NumericString!, \$input: UpdateFolderInput!) {
                    updateFolder(id: \$id, input: \$input) {
                        id
                        {$fieldsString}
                    }
                }
            ",
            'variables' => [
                'id' => (string)$folderId,
                'input' => $input,
            ],
        ];
    }

    public function makeDeleteFolderParameters(int|string $folderId): array
    {
        return [
            'query' => '
                mutation deleteFolder($id: NumericString!) {
                    deleteFolder(id: $id)
                }
            ',
            'variables' => [
                'id' => (string)$folderId,
            ],
        ];
    }
}
