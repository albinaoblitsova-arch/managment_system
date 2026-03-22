<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Carbon\Carbon;
use Tests\TestCase;

class ApiTokenAuthenticationTest extends TestCase
{
    public function testQueryWithReadTokenSucceeds(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => null,
        ]);
        $token = $user->createToken('test-token', ['read']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token->plainTextToken,
        ])->postJson('/graphql', [
            'query' => '{ currentUser { id } }',
        ]);

        $response->assertStatus(200);
        $response->assertJsonPath('data.currentUser.id', (string)$user->id);
    }

    public function testMutationWithReadTokenFails(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => null,
        ]);
        $token = $user->createToken('test-token', ['read']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token->plainTextToken,
        ])->postJson('/graphql', [
            'query' => 'mutation { logout }',
        ]);

        $response->assertStatus(200);
        $response->assertJsonPath('errors.0.message', 'API token requires "write" ability to perform mutations.');
    }

    public function testMutationWithWriteTokenSucceeds(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => null,
        ]);
        $token = $user->createToken('test-token', ['read', 'write']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token->plainTextToken,
        ])->postJson('/graphql', [
            'query' => 'mutation { logout }',
        ]);

        $response->assertStatus(200);
        $response->assertJsonMissingPath('errors');
    }

    public function testDeactivatedUserWithTokenFails(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => Carbon::now()->subDay(),
        ]);
        $token = $user->createToken('test-token', ['read']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token->plainTextToken,
        ])->postJson('/graphql', [
            'query' => '{ currentUser { id } }',
        ]);

        $response->assertStatus(401);
        $response->assertJson(['message' => 'Unauthenticated.']);
    }

    public function testExpiredTokenFails(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => null,
        ]);
        $token = $user->createToken('test-token', ['read']);

        $token->accessToken->update([
            'expires_at' => Carbon::now()->subDay(),
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token->plainTextToken,
        ])->postJson('/graphql', [
            'query' => '{ currentUser { id } }',
        ]);

        $response->assertStatus(401);
        $response->assertJson(['message' => 'Unauthenticated.']);
    }

    public function testInvalidTokenFails(): void
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer invalid_token_123',
        ])->postJson('/graphql', [
            'query' => '{ currentUser { id } }',
        ]);

        $response->assertStatus(401);
        $response->assertJson(['message' => 'Unauthenticated.']);
    }
}
