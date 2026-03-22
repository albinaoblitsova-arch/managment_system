<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use App\Schema\UserSchema;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int32Field;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class UserTaskOrderSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            ManyToOneField::new(UserSchema::class)->onDeleteCascade(),
            ManyToOneField::new(TaskSchema::class)->onDeleteCascade(),
            Int32Field::new('position'),
        ]);
        $model->unique(['user', 'task']);
        $model->disableTimestampFields();
    }
}
