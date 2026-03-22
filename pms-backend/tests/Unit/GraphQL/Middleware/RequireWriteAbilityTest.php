<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Middleware;

use App\GraphQL\Middleware\RequireWriteAbility;
use App\Models\User;
use Closure;
use GraphQL\Executor\ExecutionResult;
use GraphQL\Server\OperationParams as BaseOperationParams;
use GraphQL\Type\Schema;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\OperationParams;
use Tests\TestCase;

class RequireWriteAbilityTest extends TestCase
{
    private RequireWriteAbility $middleware;
    private Schema $schema;

    protected function setUp(): void
    {
        parent::setUp();
        $this->middleware = new RequireWriteAbility();
        $this->schema = $this->app->make('graphql')->schema('default');
    }

    public function testSsoSessionWithMutationPasses(): void
    {
        $user = User::factory()->create();
        Auth::setUser($user);

        $params = $this->createOperationParams('mutation { logout }');

        $nextCalled = false;
        $next = $this->createNextClosure($nextCalled);

        $this->middleware->handle('default', $this->schema, $params, null, null, $next);

        $this->assertTrue($nextCalled);
    }

    public function testTokenWithWriteAbilityAndMutationPasses(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test', ['read', 'write']);
        Auth::setUser($user->withAccessToken($token->accessToken));

        $params = $this->createOperationParams('mutation { logout }');

        $nextCalled = false;
        $next = $this->createNextClosure($nextCalled);

        $this->middleware->handle('default', $this->schema, $params, null, null, $next);

        $this->assertTrue($nextCalled);
    }

    public function testTokenWithReadAbilityAndMutationReturnsError(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test', ['read']);
        Auth::setUser($user->withAccessToken($token->accessToken));

        $params = $this->createOperationParams('mutation { logout }');

        $nextCalled = false;
        $next = $this->createNextClosure($nextCalled);

        $result = $this->middleware->handle('default', $this->schema, $params, null, null, $next);

        $this->assertFalse($nextCalled);
        $this->assertNotEmpty($result->errors);
        $this->assertStringContainsString('write', $result->errors[0]->getMessage());
    }

    public function testTokenWithReadAbilityAndQueryPasses(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test', ['read']);
        Auth::setUser($user->withAccessToken($token->accessToken));

        $params = $this->createOperationParams('query { currentUser { id } }');

        $nextCalled = false;
        $next = $this->createNextClosure($nextCalled);

        $this->middleware->handle('default', $this->schema, $params, null, null, $next);

        $this->assertTrue($nextCalled);
    }

    public function testNullQueryPasses(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test', ['read']);
        Auth::setUser($user->withAccessToken($token->accessToken));

        $params = $this->createOperationParamsWithNullQuery();

        $nextCalled = false;
        $next = $this->createNextClosure($nextCalled);

        $this->middleware->handle('default', $this->schema, $params, null, null, $next);

        $this->assertTrue($nextCalled);
    }

    public function testSubscriptionWithReadAbilityPasses(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test', ['read']);
        Auth::setUser($user->withAccessToken($token->accessToken));

        $params = $this->createOperationParams('subscription { onTaskUpdated { id } }');

        $nextCalled = false;
        $next = $this->createNextClosure($nextCalled);

        $this->middleware->handle('default', $this->schema, $params, null, null, $next);

        $this->assertTrue($nextCalled);
    }

    public function testInvalidGraphQLPasses(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test', ['read']);
        Auth::setUser($user->withAccessToken($token->accessToken));

        $params = $this->createOperationParams('this is not valid graphql {{{');

        $nextCalled = false;
        $next = $this->createNextClosure($nextCalled);

        $this->middleware->handle('default', $this->schema, $params, null, null, $next);

        $this->assertTrue($nextCalled);
    }

    private function createOperationParams(string $query): OperationParams
    {
        $baseParams = BaseOperationParams::create(['query' => $query]);
        return new OperationParams($baseParams);
    }

    private function createOperationParamsWithNullQuery(): OperationParams
    {
        $baseParams = BaseOperationParams::create([]);
        return new OperationParams($baseParams);
    }

    private function createNextClosure(bool &$called): Closure
    {
        return function ($schemaName, $schema, $params, $rootValue, $contextValue) use (&$called) {
            $called = true;
            return new ExecutionResult([]);
        };
    }
}
