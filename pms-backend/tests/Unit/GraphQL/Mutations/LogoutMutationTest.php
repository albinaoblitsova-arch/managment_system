<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations;

use Illuminate\Support\Facades\Auth;
use Tests\TestCase;
use Tests\Unit\GraphQL\Queries\Services\UserTestService;

class LogoutMutationTest extends TestCase
{
    private UserTestService $userTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->userTestService = app(UserTestService::class);
    }

    public function testLogoutMutation(): void
    {
        $parameters = $this->userTestService->makeUsersQueryParameters();

        $this->postJson('/graphql', $parameters)->assertStatus(401);

        $this->authenticate();
        $this->assertTrue(Auth::check());
        $this->postJson('/graphql', $parameters)->assertStatus(200);

        $this->postJson('/graphql', [
            'query' => '
                    mutation {
                        logout
                    }
                ',
        ])
            ->assertStatus(200)
            ->assertJson([
                'data' => [
                    'logout' => true,
                ],
            ]);

        $this->assertFalse(Auth::check());
        $this->postJson('/graphql', $parameters)->assertStatus(401);
    }
}
