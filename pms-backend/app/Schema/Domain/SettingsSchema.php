<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use App\Schema\UserSchema;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class SettingsSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            ManyToOneField::new(ProjectSchema::class),
            ManyToOneField::new(UserSchema::class, 'service_user'),
            ManyToOneField::new(UserSchema::class, 'cron_user'),
            ManyToOneField::new(UserSchema::class, 'responsible_vacations_user'),
        ]);
    }
}
