<?php

declare(strict_types=1);

namespace App\Schema\Framework;

use Feip\LaravelMigrationGenerator\Fields\Numeric\Int32Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;
use Feip\LaravelMigrationGenerator\Models\PkType;

final class CacheSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->tableName('cache');
        $model->pk(PkType::MANUAL, 'cache_pkey', 'key');
        $model->add([
            StringField::new('key')->maxLength(255),
            TextField::new('value'),
            Int32Field::new('expiration'),
        ]);
        $model->disableTimestampFields();
    }
}
