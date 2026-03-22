<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use App\Schema\UserSchema;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class ProjectMemberSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            ManyToOneField::new(ProjectSchema::class),
            ManyToOneField::new(UserSchema::class, 'member'),
        ]);
        $model->unique(['project', 'member']);
        $model->disableTimestampFields();
    }
}
