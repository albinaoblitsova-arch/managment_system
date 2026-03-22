<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use App\Schema\UserSchema;
use Feip\LaravelMigrationGenerator\Fields\Datetime\DateField;
use Feip\LaravelMigrationGenerator\Fields\Datetime\TimestampField;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int64Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class TimeRecordSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('weeek_id')->unique()->optional(),
            StringField::new('everhour_id')->unique()->optional(),
            ManyToOneField::new(UserSchema::class),
            ManyToOneField::new(TaskSchema::class),
            Int64Field::new('time_in_seconds'),
            DateField::new('date'),
            TimestampField::new('created_at'),
            TimestampField::new('updated_at'),
        ]);
        $model->disableTimestampFields();
    }
}
