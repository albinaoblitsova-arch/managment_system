<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use App\Schema\UserSchema;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class TaskAssigneeSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            ManyToOneField::new(TaskSchema::class),
            ManyToOneField::new(UserSchema::class),
        ]);
        $model->unique(['task', 'user']);
        $model->disableTimestampFields();
    }
}
