<?php

declare(strict_types=1);

namespace App\Schema\Framework;

use Feip\LaravelMigrationGenerator\Fields\Datetime\TimestampField;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Migrations\RawDbExpr;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class FailedJobSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('uuid')->unique(),
            TextField::new('connection'),
            TextField::new('queue'),
            TextField::new('payload'),
            TextField::new('exception'),
            TimestampField::new('failed_at')->default(new RawDbExpr('CURRENT_TIMESTAMP')),
        ]);
        $model->disableTimestampFields();
    }
}
