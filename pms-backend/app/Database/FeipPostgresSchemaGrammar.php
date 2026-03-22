<?php

declare(strict_types=1);

namespace App\Database;

use Illuminate\Database\Schema\Grammars\PostgresGrammar;

class FeipPostgresSchemaGrammar extends PostgresGrammar
{
    public function getDateFormat(): string
    {
        return 'Y-m-d H:i:sP';
    }
}
