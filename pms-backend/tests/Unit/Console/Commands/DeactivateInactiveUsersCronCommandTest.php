<?php

declare(strict_types=1);

namespace Tests\Unit\Console\Commands;

use App\Console\Commands\DeactivateInactiveUsersCronCommand;
use App\Models\User;
use Carbon\Carbon;
use GuzzleHttp\Exception\ConnectException;
use Laravel\Socialite\Two\Token;
use Mockery;
use Tests\TestCase;
use Tests\Traits\MockAuthProviderTrait;

class DeactivateInactiveUsersCronCommandTest extends TestCase
{
    use MockAuthProviderTrait;

    public function testDeactivatesUsersWithExpiredTokens()
    {
        /** @var User $user */
        $user = User::factory()->create([
            'google_token_expires_at' => Carbon::now()->subDay(),
            'google_refresh_token' => 'expired_refresh_token',
            'deactivated_at' => null,
        ]);

        $mockProvider = $this->setupMockAuthProvider();
        $mockProvider->shouldReceive('refreshToken')->with($user->google_refresh_token)->andReturn($this->getMockToken(''));

        $this->assertNull($user->deactivated_at);

        $this->artisan(DeactivateInactiveUsersCronCommand::class)->assertExitCode(0);

        $user->refresh();
        $this->assertNotNull($user->deactivated_at);
    }

    public function testDoesNotDeactivateUsersWithValidTokens()
    {
        $user = User::factory()->create([
            'google_token_expires_at' => Carbon::now()->addDay(),
            'google_refresh_token' => 'valid_refresh_token',
            'deactivated_at' => null,
        ]);

        $mockProvider = $this->setupMockAuthProvider();
        $mockProvider->shouldReceive('refreshToken')->with($user->google_refresh_token)->andReturn($this->getMockToken('new_refresh_token'));

        $this->assertNull($user->deactivated_at);

        $this->artisan(DeactivateInactiveUsersCronCommand::class)->assertExitCode(0);

        $user->refresh();
        $this->assertNull($user->deactivated_at);
    }

    public function testDoesNotDeactivateUsersDueToNetworkErrors()
    {
        $user = User::factory()->create([
            'google_token_expires_at' => Carbon::now()->addDay(),
            'google_refresh_token' => 'valid_refresh_token',
            'deactivated_at' => null,
        ]);

        $mockProvider = $this->setupMockAuthProvider();
        $mockProvider->shouldReceive('refreshToken')->with($user->google_refresh_token)->andThrow(new ConnectException('Connection error', Mockery::mock('Psr\Http\Message\RequestInterface')));

        $this->assertNull($user->deactivated_at);

        $this->artisan(DeactivateInactiveUsersCronCommand::class)->assertExitCode(0);

        $user->refresh();
        $this->assertNull($user->deactivated_at);
    }

    private function getMockToken(string $refreshToken): Token
    {
        $mockToken = Mockery::mock('Laravel\Socialite\Two\Token');
        $mockToken->token = 'new_access_token';
        $mockToken->refreshToken = $refreshToken;
        $mockToken->expiresIn = 3600;
        $mockToken->approvedScopes = [];

        return $mockToken;
    }
}
