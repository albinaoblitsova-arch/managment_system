<?php

declare(strict_types=1);

namespace App\Database;

use Illuminate\Database\Connection;
use Illuminate\Database\DatabaseServiceProvider;

class FeipDatabaseServiceProvider extends DatabaseServiceProvider
{
    public function boot(): void
    {
        parent::boot();

        Connection::resolverFor('pgsql', function ($connection, $database, $prefix, $config): Connection {
            return new FeipPostgresConnection($connection, $database, $prefix, $config);
        });
    }
}
