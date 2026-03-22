<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int32Field;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class ProjectTaskOrderSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            ManyToOneField::new(ProjectSchema::class)->onDeleteCascade(),
            ManyToOneField::new(TaskSchema::class)->onDeleteCascade(),
            Int32Field::new('position'),
        ]);
        $model->unique(['project', 'task']);
        $model->disableTimestampFields();
    }
}
