<?php

declare(strict_types=1);

namespace Tests;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Testing\TestResponse;
use Mockery;

abstract class TestCase extends BaseTestCase
{
    use RefreshDatabase;

    private ?User $asUser = null;

    protected function authenticate(?User $asUser = null): User
    {
        $this->asUser = $asUser;

        $mockSocialite = Mockery::mock('Laravel\Socialite\Contracts\Factory');
        $mockDriver = Mockery::mock('Laravel\Socialite\Contracts\Provider');

        $mockSocialite->shouldReceive('driver')->with('app-google')->andReturn($mockDriver);
        $mockDriver->shouldReceive('setCode')
            ->withArgs(function (string $receivedCode): bool {
                $code = $this->getAuthCode();
                return $code === $receivedCode;
            })
            ->andReturn($mockDriver);
        $mockDriver->shouldReceive('with')->andReturn($mockDriver);
        $mockDriver->shouldReceive('user')->andReturnUsing(function () {
            $mockUser = Mockery::mock('Laravel\Socialite\Two\User');
            $mockUser->shouldReceive('getAvatar')->andReturn(null);

            $mockUser->id = $this->asUser->google_id ?? '123456';
            $mockUser->name = $this->asUser->name ?? 'Test User';
            $mockUser->email = $this->asUser->email ?? 'test@example.com';
            $mockUser->token = 'test_token';

            return $mockUser;
        });

        $this->app->instance('Laravel\Socialite\Contracts\Factory', $mockSocialite);

        $response = $this->postJson('/graphql/guest', [
            'query' => '
                mutation($code: String!) {
                    googleSSOAuth(code: $code) {
                        id
                    }
                }
            ',
            'variables' => [
                'code' => $this->getAuthCode(),
            ],
        ]);
        $response->assertStatus(200);

        $user = User::findOrFail($response->json('data.googleSSOAuth.id'));

        $this->actingAs($user);

        return $user;
    }

    protected function checkFieldValidationError(TestResponse $response, string $fieldName, ?string $errorMessage = null): void
    {
        $error = [$fieldName => [
            $errorMessage ?? sprintf('The selected %s is invalid.', str_replace('_', ' ', $fieldName)),
        ]];

        $response
            ->assertStatus(200)
            ->assertJson([
                'errors' => [[
                    'message' => 'validation',
                    'extensions' => [
                        'validation' => $error,
                        'category' => 'validation',
                    ],
                ]],
            ]);
    }

    private function getAuthCode(): string
    {
        return sprintf('test_code%d', $this->asUser->id ?? 0);
    }
}
