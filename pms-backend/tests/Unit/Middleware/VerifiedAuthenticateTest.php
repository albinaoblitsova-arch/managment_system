<?php

declare(strict_types=1);

namespace Tests\Unit\Middleware;

use App\Http\Middleware\VerifiedAuthenticate;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class VerifiedAuthenticateTest extends TestCase
{
    private VerifiedAuthenticate $middleware;

    protected function setUp(): void
    {
        parent::setUp();
        $this->middleware = $this->app->make(VerifiedAuthenticate::class);
    }

    public function testSanctumTokenBypassesGoogleVerification(): void
    {
        // User with expired/invalid Google token - would normally fail Google verification
        // but should pass because they're using a Sanctum token
        $user = User::factory()->create([
            'deactivated_at' => null,
            'google_token' => 'expired_token',
            'google_token_validated_at' => Carbon::now()->subHour(),
        ]);

        $token = $user->createToken('test-token', ['read']);
        $userWithToken = $user->withAccessToken($token->accessToken);
        Auth::setUser($userWithToken);

        $request = Request::create('/graphql', 'POST');
        $request->setUserResolver(fn () => $userWithToken);

        $nextCalled = false;
        $next = function ($req) use (&$nextCalled) {
            $nextCalled = true;
            return new Response('OK');
        };

        $response = $this->middleware->handle($request, $next);

        $this->assertTrue($nextCalled);
        $this->assertEquals('OK', $response->getContent());
    }

    public function testUserWithValidGoogleTokenPasses(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => null,
            'google_token' => 'valid_token',
            'google_token_validated_at' => Carbon::now(),
        ]);

        Auth::setUser($user);

        $request = Request::create('/graphql', 'POST');
        $request->setUserResolver(fn () => $user);

        $nextCalled = false;
        $next = function ($req) use (&$nextCalled) {
            $nextCalled = true;
            return new Response('OK');
        };

        $response = $this->middleware->handle($request, $next);

        $this->assertTrue($nextCalled);
        $this->assertEquals('OK', $response->getContent());
    }
}
