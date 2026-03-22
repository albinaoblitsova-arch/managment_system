<?php

declare(strict_types=1);

namespace App\Schema\Framework;

use Feip\LaravelMigrationGenerator\Fields\Numeric\Int16Field;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int32Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class JobSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('queue')->index(),
            TextField::new('payload'),
            Int16Field::new('attempts'),
            Int32Field::new('reserved_at')->optional(),
            Int32Field::new('available_at'),
            Int32Field::new('created_at'),
        ]);
        $model->disableTimestampFields();
    }
}
