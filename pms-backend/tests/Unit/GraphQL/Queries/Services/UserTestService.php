<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries\Services;

final class UserTestService
{
    public function makeUsersQueryParameters(): array
    {
        return [
            'query' => '
                {
                    users(first: 3) {
                        data {
                            id
                            name
                            email
                            guild {
                                id
                                name
                            }
                        }
                        paginatorInfo {
                            total
                            currentPage
                        }
                    }
                }
            ',
        ];
    }

    public function makeCurrentUserQueryParameters(): array
    {
        return [
            'query' => '
            {
                currentUser {
                    id
                    name
                    email
                    personal_access_token
                    guild {
                        id
                        name
                    }
                }
            }',
        ];
    }
}
