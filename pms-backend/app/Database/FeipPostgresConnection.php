<?php

declare(strict_types=1);

namespace App\Database;

use Illuminate\Database\Grammar;
use Illuminate\Database\PostgresConnection;

class FeipPostgresConnection extends PostgresConnection
{
    protected function getDefaultQueryGrammar(): Grammar
    {
        return $this->withTablePrefix(new FeipPostgresQueryGrammar());
    }

    protected function getDefaultSchemaGrammar(): Grammar
    {
        return $this->withTablePrefix(new FeipPostgresSchemaGrammar());
    }
}
