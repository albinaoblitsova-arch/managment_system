<?php

declare(strict_types=1);

namespace App\Schema\Domain\Vacations;

use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

class VacationLockSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('name')->unique(),
        ]);
    }
}
