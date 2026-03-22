<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use App\Schema\UserSchema;
use Feip\LaravelMigrationGenerator\Fields\Datetime\TimestampField;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class CommentSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('clickup_id')->unique()->optional(),
            ManyToOneField::new(TaskSchema::class),
            ManyToOneField::new(UserSchema::class, 'author'),
            TextField::new('text'),
            TimestampField::new('datetime'),
        ]);
        $model->disableTimestampFields();
    }
}
