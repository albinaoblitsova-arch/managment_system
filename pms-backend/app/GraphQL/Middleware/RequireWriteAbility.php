<?php

declare(strict_types=1);

namespace App\GraphQL\Middleware;

use Closure;
use GraphQL\Error\Error;
use GraphQL\Executor\ExecutionResult;
use GraphQL\Type\Schema;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\ExecutionMiddleware\AbstractExecutionMiddleware;
use Rebing\GraphQL\Support\OperationParams;

class RequireWriteAbility extends AbstractExecutionMiddleware
{
    public function handle(string $schemaName, Schema $schema, OperationParams $params, $rootValue, $contextValue, Closure $next): ExecutionResult
    {
        if ($this->isMutation($params) && $this->hasTokenWithoutWriteAbility()) {
            return new ExecutionResult(null, [
                new Error('API token requires "write" ability to perform mutations.'),
            ]);
        }

        return $next($schemaName, $schema, $params, $rootValue, $contextValue);
    }

    private function isMutation(OperationParams $params): bool
    {
        if ($params->query === null) {
            return false;
        }

        // Use regex for performance - avoid full GraphQL parsing on every request
        // Matches: mutation, mutation {, mutation Name, mutation Name(
        return (bool)preg_match('/^\s*mutation\b/i', $params->query);
    }

    private function hasTokenWithoutWriteAbility(): bool
    {
        $user = Auth::user();

        if ($user === null) {
            return false;
        }

        $token = $user->currentAccessToken();

        if ($token === null) {
            return false;
        }

        return $token->cant('write');
    }
}
