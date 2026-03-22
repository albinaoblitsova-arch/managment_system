<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Users;

use App\Models\User;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\UserTestService;

class UpdateUserMutationTest extends TestCase
{
    private UserTestService $userTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->userTestService = app(UserTestService::class);
    }

    public function testUpdateUserWithInvalidId()
    {
        $this->authenticate();

        $response = $this->postJson('/graphql', $this->userTestService->makeUpdateUserParameters(999, ['name' => 'Updated User Name']));

        $response->assertStatus(200)
            ->assertJsonStructure(['errors' => [['message']]]);
    }

    public function testUpdateUserWithValidData()
    {
        $user = User::factory()->create();
        $this->authenticate();

        $response = $this->postJson('/graphql', $this->userTestService->makeUpdateUserParameters($user->id, ['name' => 'Updated User Name', 'email' => 'updated@example.com']));

        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'updateUser' => [
                        'id' => $user->id,
                        'name' => 'Updated User Name',
                        'email' => 'updated@example.com',
                    ],
                ],
            ]);
    }

    public function testUpdateUserWithInvalidData()
    {
        $user = User::factory()->create();
        $this->authenticate();

        $response = $this->postJson('/graphql', $this->userTestService->makeUpdateUserParameters($user->id, ['email' => 'invalid-email']));

        $response->assertStatus(200)
            ->assertJsonStructure(['errors' => [['message']]]);
    }
}
