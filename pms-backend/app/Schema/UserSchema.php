<?php

declare(strict_types=1);

namespace App\Schema;

use App\Enums\GenderType;
use App\Schema\Domain\GuildSchema;
use Feip\LaravelMigrationGenerator\Fields\BooleanField;
use Feip\LaravelMigrationGenerator\Fields\Datetime\DateField;
use Feip\LaravelMigrationGenerator\Fields\Datetime\TimestampField;
use Feip\LaravelMigrationGenerator\Fields\EnumField;
use Feip\LaravelMigrationGenerator\Fields\ManyToOneField;
use Feip\LaravelMigrationGenerator\Fields\Numeric\DecimalField;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

final class UserSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            StringField::new('clickup_id')->optional()->unique(),
            StringField::new('weeek_id')->optional()->unique(),
            StringField::new('name'),
            StringField::new('email')->optional()->unique(),
            StringField::new('google_id')->optional()->unique(),
            TextField::new('google_token')->optional(),
            TextField::new('google_refresh_token')->optional(),
            TimestampField::new('google_token_expires_at'),
            TextField::new('avatar_url')->optional(),
            TimestampField::new('avatar_url_updated_at')->optional(),
            ManyToOneField::new(GuildSchema::class)->optional(),
            TimestampField::new('google_token_validated_at'),
            BooleanField::new('is_alien'),
            TimestampField::new('deactivated_at')->optional(),
            EnumField::new('gender', GenderType::class)->optional(),
            BooleanField::new('is_team_lead'),
            StringField::new('personal_access_token')->optional()->unique(),
            DateField::new('current_employment_start_date')->optional(),
            DecimalField::new('full_time_equivalent'),
            BooleanField::new('is_eligible_for_vacation'),
            BooleanField::new('is_production_worker'),
        ]);
        $model->disableTimestampFields();
    }
}
