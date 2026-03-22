<?php

declare(strict_types=1);

namespace App\Schema;

use App\Enums\UserSpecialRoleEnum;
use Feip\LaravelMigrationGenerator\Fields\EnumField;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

class UserSpecialRoleSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            ManyToOneField::new(UserSchema::class)->index(),
            EnumField::new('role', UserSpecialRoleEnum::class),
        ]);
    }
}
