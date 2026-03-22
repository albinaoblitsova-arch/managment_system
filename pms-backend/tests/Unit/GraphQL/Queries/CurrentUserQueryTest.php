<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use App\Models\User;
use Tests\TestCase;
use Tests\Unit\GraphQL\Queries\Services\UserTestService;

class CurrentUserQueryTest extends TestCase
{
    private UserTestService $userTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->userTestService = app(UserTestService::class);
    }

    public function testCurrentUserQuery()
    {
        User::factory()->create();

        $parameters = $this->userTestService->makeCurrentUserQueryParameters();

        $this->postJson('/graphql', $parameters)->assertStatus(401);

        $this->authenticate();
        $response = $this->postJson('/graphql', $parameters);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'currentUser' => [
                        'id',
                        'name',
                        'email',
                        'personal_access_token',
                        'guild' => [
                            'id',
                            'name',
                        ],
                    ],
                ],
            ]);

        $this->assertCount(5, $response->json('data.currentUser'));
    }
}
