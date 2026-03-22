<?php

declare(strict_types=1);

namespace Tests\Unit\Middleware;

use App\Http\Middleware\SanctumTokenAuth;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class SanctumTokenAuthTest extends TestCase
{
    private SanctumTokenAuth $middleware;

    protected function setUp(): void
    {
        parent::setUp();
        $this->middleware = new SanctumTokenAuth();
    }

    public function testRequestWithoutBearerPassesToNextMiddleware(): void
    {
        $request = Request::create('/graphql', 'POST');

        $nextCalled = false;
        $next = function ($req) use (&$nextCalled) {
            $nextCalled = true;
            return new Response('OK');
        };

        $response = $this->middleware->handle($request, $next);

        $this->assertTrue($nextCalled);
        $this->assertEquals('OK', $response->getContent());
        $this->assertNull(Auth::user());
    }

    public function testRequestWithValidBearerSetsAuthUser(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => null,
        ]);
        $token = $user->createToken('test-token', ['read']);
        $plainTextToken = $token->plainTextToken;

        $request = Request::create('/graphql', 'POST');
        $request->headers->set('Authorization', 'Bearer ' . $plainTextToken);

        $nextCalled = false;
        $authUserInNext = null;
        $next = function ($req) use (&$nextCalled, &$authUserInNext) {
            $nextCalled = true;
            $authUserInNext = Auth::user();
            return new Response('OK');
        };

        $response = $this->middleware->handle($request, $next);

        $this->assertTrue($nextCalled);
        $this->assertNotNull($authUserInNext);
        $this->assertEquals($user->id, $authUserInNext->id);
        $this->assertNotNull($authUserInNext->currentAccessToken());
    }

    public function testRequestWithInvalidBearerReturns401(): void
    {
        $request = Request::create('/graphql', 'POST');
        $request->headers->set('Authorization', 'Bearer invalid_token_123');

        $nextCalled = false;
        $next = function ($req) use (&$nextCalled) {
            $nextCalled = true;
            return new Response('OK');
        };

        $response = $this->middleware->handle($request, $next);

        $this->assertFalse($nextCalled);
        $this->assertEquals(401, $response->getStatusCode());
    }

    public function testRequestWithDeactivatedUserBearerReturns401(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => Carbon::now()->subDay(),
        ]);
        $token = $user->createToken('test-token', ['read']);
        $plainTextToken = $token->plainTextToken;

        $request = Request::create('/graphql', 'POST');
        $request->headers->set('Authorization', 'Bearer ' . $plainTextToken);

        $nextCalled = false;
        $next = function ($req) use (&$nextCalled) {
            $nextCalled = true;
            return new Response('OK');
        };

        $response = $this->middleware->handle($request, $next);

        $this->assertFalse($nextCalled);
        $this->assertEquals(401, $response->getStatusCode());
    }

    public function testRequestWithExpiredTokenReturns401(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => null,
        ]);
        $token = $user->createToken('test-token', ['read']);

        // Manually expire the token
        $token->accessToken->update([
            'expires_at' => Carbon::now()->subDay(),
        ]);

        $plainTextToken = $token->plainTextToken;

        $request = Request::create('/graphql', 'POST');
        $request->headers->set('Authorization', 'Bearer ' . $plainTextToken);

        $nextCalled = false;
        $next = function ($req) use (&$nextCalled) {
            $nextCalled = true;
            return new Response('OK');
        };

        $response = $this->middleware->handle($request, $next);

        $this->assertFalse($nextCalled);
        $this->assertEquals(401, $response->getStatusCode());
    }

    public function testLastUsedAtIsUpdatedAfterAuthentication(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => null,
        ]);
        $token = $user->createToken('test-token', ['read']);
        $plainTextToken = $token->plainTextToken;

        $this->assertNull($token->accessToken->last_used_at);

        $request = Request::create('/graphql', 'POST');
        $request->headers->set('Authorization', 'Bearer ' . $plainTextToken);

        $next = function ($req) {
            return new Response('OK');
        };

        $this->middleware->handle($request, $next);

        $token->accessToken->refresh();
        $this->assertNotNull($token->accessToken->last_used_at);
    }

    public function testRequestWithOrphanTokenReturns401(): void
    {
        $user = User::factory()->create([
            'deactivated_at' => null,
        ]);
        $token = $user->createToken('test-token', ['read']);
        $plainTextToken = $token->plainTextToken;

        $user->delete();

        $request = Request::create('/graphql', 'POST');
        $request->headers->set('Authorization', 'Bearer ' . $plainTextToken);

        $nextCalled = false;
        $next = function ($req) use (&$nextCalled) {
            $nextCalled = true;
            return new Response('OK');
        };

        $response = $this->middleware->handle($request, $next);

        $this->assertFalse($nextCalled);
        $this->assertEquals(401, $response->getStatusCode());
    }
}
