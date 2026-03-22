<?php

declare(strict_types=1);

namespace App\Schema\Framework;

use Feip\LaravelMigrationGenerator\Fields\Numeric\Int32Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;
use Feip\LaravelMigrationGenerator\Models\PkType;

final class CacheLockSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->pk(PkType::MANUAL, 'cache_locks_pkey', 'key');
        $model->add([
            StringField::new('key')->maxLength(255),
            StringField::new('owner')->maxLength(255),
            Int32Field::new('expiration'),
        ]);
        $model->disableTimestampFields();
    }
}
