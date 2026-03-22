<?php

declare(strict_types=1);

namespace App\Schema\Framework;

use Feip\LaravelMigrationGenerator\Fields\Datetime\TimestampField;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int64Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class PersonalAccessTokenSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('tokenable_type')->maxLength(255),
            Int64Field::new('tokenable_id'),
            TextField::new('name'),
            StringField::new('token')->maxLength(64)->unique(),
            TextField::new('abilities')->optional(),
            TimestampField::new('last_used_at')->optional(),
            TimestampField::new('expires_at')->optional()->index(),
            TimestampField::new('created_at')->optional(),
            TimestampField::new('updated_at')->optional(),
        ]);
        $model->index(
            ['tokenable_type', 'tokenable_id'],
            '',
            'personal_access_tokens_tokenable_type_tokenable_id_index'
        );
        $model->disableTimestampFields();
    }
}
