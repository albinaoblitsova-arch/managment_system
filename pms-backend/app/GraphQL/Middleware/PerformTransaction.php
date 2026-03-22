<?php

declare(strict_types=1);

namespace App\GraphQL\Middleware;

use Closure;
use DB;
use GraphQL\Executor\ExecutionResult;
use GraphQL\Type\Schema;
use Rebing\GraphQL\Support\ExecutionMiddleware\AbstractExecutionMiddleware;
use Rebing\GraphQL\Support\OperationParams;

class PerformTransaction extends AbstractExecutionMiddleware
{
    public function handle(string $schemaName, Schema $schema, OperationParams $params, $rootValue, $contextValue, Closure $next): ExecutionResult
    {
        $initialTransactionLevel = DB::transactionLevel();
        DB::beginTransaction();

        try {
            /** @var ExecutionResult $result */
            $result = $next($schemaName, $schema, $params, $rootValue, $contextValue);
            if ($result->errors === []) {
                DB::commit();
            }

            return $result;
        } finally {
            DB::rollBack($initialTransactionLevel);
        }
    }
}
