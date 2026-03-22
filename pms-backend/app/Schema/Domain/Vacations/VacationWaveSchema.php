<?php

declare(strict_types=1);

namespace App\Schema\Domain\Vacations;

use Feip\LaravelMigrationGenerator\Fields\BooleanField;
use Feip\LaravelMigrationGenerator\Fields\Datetime\DateField;
use Feip\LaravelMigrationGenerator\Fields\Numeric\Int32Field;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;

class VacationWaveSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->add([
            Int32Field::new('year_to_plan'),
            DateField::new('start_date'),
            DateField::new('end_date'),
            BooleanField::new('is_active'),
        ]);
    }
}
