<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use Feip\LaravelMigrationGenerator\Fields\BooleanField;
use Feip\LaravelMigrationGenerator\Fields\Datetime\TimestampField;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class SpaceSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('clickup_id')->unique()->optional(),
            StringField::new('name'),
            BooleanField::new('is_private'),
            BooleanField::new('is_archived'),
            TimestampField::new('folders_synchronized_at')->optional(),
            TimestampField::new('lists_synchronized_at')->optional(),
            TimestampField::new('deleted_at')->optional(),
        ]);
        $model->disableTimestampFields();
    }
}
