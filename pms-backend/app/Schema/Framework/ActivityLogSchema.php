<?php

declare(strict_types=1);

namespace App\Schema\Framework;

use Feip\LaravelMigrationGenerator\Fields\Datetime\TimestampField;
use Feip\LaravelMigrationGenerator\Fields\JsonField;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int64Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Fields\UuidField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class ActivityLogSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->tableName('activity_log');
        $model->add([
            StringField::new('log_name')->maxLength(255)->optional()->index(),
            TextField::new('description'),
            StringField::new('subject_type')->maxLength(255)->optional(),
            Int64Field::new('subject_id')->optional(),
            StringField::new('causer_type')->maxLength(255)->optional(),
            Int64Field::new('causer_id')->optional(),
            JsonField::new('properties')->optional(),
            StringField::new('event')->maxLength(255)->optional(),
            UuidField::new('batch_uuid')->optional(),
            TimestampField::new('created_at')->optional(),
            TimestampField::new('updated_at')->optional(),
        ]);
        $model->index(['subject_type', 'subject_id'], '', 'subject');
        $model->index(['causer_type', 'causer_id'], '', 'causer');
        $model->disableTimestampFields();
    }
}
