<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class GuildSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('name')->unique(),
        ]);
        $model->disableTimestampFields();
    }
}
