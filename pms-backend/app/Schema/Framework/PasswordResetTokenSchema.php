<?php

declare(strict_types=1);

namespace App\Schema\Framework;

use Feip\LaravelMigrationGenerator\Fields\Datetime\TimestampField;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;
use Feip\LaravelMigrationGenerator\Models\PkType;

final class PasswordResetTokenSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->pk(PkType::MANUAL, 'password_reset_tokens_pkey', 'email');
        $model->add([
            StringField::new('email'),
            StringField::new('token'),
            TimestampField::new('created_at')->optional(),
        ]);
        $model->disableTimestampFields();
    }
}
