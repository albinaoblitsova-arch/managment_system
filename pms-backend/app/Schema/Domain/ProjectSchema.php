<?php

declare(strict_types=1);

namespace App\Schema\Domain;

use Feip\LaravelMigrationGenerator\Fields\BooleanField;
use Feip\LaravelMigrationGenerator\Fields\Datetime\TimestampField;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int64Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class ProjectSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('clickup_id')->unique()->optional(),
            Int64Field::new('weeek_id')->optional()->unique(),
            ManyToOneField::new(FolderSchema::class)->optional(),
            ManyToOneField::new(SpaceSchema::class),
            StringField::new('name'),
            BooleanField::new('is_archived'),
            BooleanField::new('is_private'),
            TimestampField::new('members_synchronized_at')->optional(),
            TimestampField::new('clickup_tasks_synchronized_at')->optional(),
            TimestampField::new('archived_clickup_tasks_synchronized_at')->optional(),
            TimestampField::new('deleted_at')->optional(),
            BooleanField::new('access_to_clickup_tasks_was_denied'),
            TimestampField::new('weeek_tasks_downloaded_at')->optional(),
            TextField::new('description')->optional(),
        ]);
        $model->disableTimestampFields();
    }
}
