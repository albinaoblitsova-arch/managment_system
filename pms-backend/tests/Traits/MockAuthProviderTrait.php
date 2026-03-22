<?php

declare(strict_types=1);

namespace Tests\Traits;

use Mockery;

trait MockAuthProviderTrait
{
    protected function setupMockAuthProvider(?string $testCode = null, ?string $email = null)
    {
        $mockSocialite = Mockery::mock('Laravel\Socialite\Contracts\Factory');
        $mockProvider = Mockery::mock('Laravel\Socialite\Contracts\Provider');

        $mockSocialite->shouldReceive('driver')->with('app-google')->andReturn($mockProvider);
        $mockProvider->shouldReceive('with')->andReturn($mockProvider);

        if ($testCode !== null) {
            $mockProvider->shouldReceive('setCode')->with($testCode)->andReturn($mockProvider);
        }

        if ($email !== null) {
            $mockUser = Mockery::mock('Laravel\Socialite\Two\User');
            $mockUser->shouldReceive('getAvatar')->andReturn(null);

            $mockProvider->shouldReceive('user')->andReturn($mockUser);

            $mockUser->id = '123456';
            $mockUser->name = 'Test User';
            $mockUser->email = $email;
            $mockUser->token = 'test_token';
            $mockUser->refreshToken = 'refresh_token';
        }

        $this->app->instance('Laravel\Socialite\Contracts\Factory', $mockSocialite);

        return $mockProvider;
    }
}
