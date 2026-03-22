<?php

declare(strict_types=1);

namespace App\Schema\Domain\Vacations;

use App\Enums\VacationRestrictionType;
use Feip\LaravelMigrationGenerator\Fields\Datetime\DateField;
use Feip\LaravelMigrationGenerator\Fields\EnumField;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int32Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

class VacationRestrictionSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            EnumField::new('type', VacationRestrictionType::class),
            Int32Field::new('year')->index(),
            DateField::new('start_date'),
            DateField::new('end_date'),
            StringField::new('name'),
            TextField::new('description')->optional(),
        ]);
    }
}
