<?php

declare(strict_types=1);

namespace App\Schema\Domain\Vacations;

use App\Schema\UserSchema;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

class VacationWaveUserSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            ManyToOneField::new(VacationWaveSchema::class),
            ManyToOneField::new(UserSchema::class),
        ]);
        $model->unique(['vacation_wave', 'user']);
    }
}
