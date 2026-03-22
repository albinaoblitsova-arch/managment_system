<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Users;

use App\Models\User;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\UserTestService;

class DeleteUserMutationTest extends TestCase
{
    private UserTestService $userTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->userTestService = app(UserTestService::class);
    }

    public function testMustBeAuthenticated()
    {
        $user = User::factory()->create();
        $this->postJson('/graphql', $this->userTestService->makeDeleteUserParameters((string)$user->id))
            ->assertStatus(401);
    }

    public function testDeleteExistingUser()
    {
        $this->authenticate();
        $user = User::factory()->create();

        $response = $this->postJson('/graphql', $this->userTestService->makeDeleteUserParameters((string)$user->id));
        $response->assertStatus(200)->assertJson(['data' => ['deleteUser' => true]]);
        $this->assertNull(User::query()->find($user->id));
    }

    public function testDeleteNonExistentUser()
    {
        $this->authenticate();
        $response = $this->postJson('/graphql', $this->userTestService->makeDeleteUserParameters('999'));
        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }
}
