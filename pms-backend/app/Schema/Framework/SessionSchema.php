<?php

declare(strict_types=1);

namespace App\Schema\Framework;

use Feip\LaravelMigrationGenerator\Fields\Numeric\Int32Field;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int64Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;
use Feip\LaravelMigrationGenerator\Models\PkType;

final class SessionSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->pk(PkType::MANUAL, 'sessions_pkey');
        $model->add([
            StringField::new('id'),
            Int64Field::new('user_id')->optional()->index(),
            StringField::new('ip_address')->maxLength(45)->optional(),
            TextField::new('user_agent')->optional(),
            TextField::new('payload'),
            Int32Field::new('last_activity')->index(),
        ]);
        $model->disableTimestampFields();
    }
}
