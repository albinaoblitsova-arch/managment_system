<?php

declare(strict_types=1);

namespace App\Schema\Framework;

use Feip\LaravelMigrationGenerator\Fields\Numeric\Int32Field;
use Feip\LaravelMigrationGenerator\Fields\Text\StringField;
use Feip\LaravelMigrationGenerator\Fields\Text\TextField;
use Feip\LaravelMigrationGenerator\Models\FeipModelSchema;
use Feip\LaravelMigrationGenerator\Models\ModelBuilder;
use Feip\LaravelMigrationGenerator\Models\PkType;

final class JobBatchSchema extends FeipModelSchema
{
    public static function configure(ModelBuilder $model): void
    {
        $model->pk(PkType::MANUAL, 'job_batches_pkey');
        $model->add([
            StringField::new('id'),
            StringField::new('name'),
            Int32Field::new('total_jobs'),
            Int32Field::new('pending_jobs'),
            Int32Field::new('failed_jobs'),
            TextField::new('failed_job_ids'),
            TextField::new('options')->optional(),
            Int32Field::new('cancelled_at')->optional(),
            Int32Field::new('created_at'),
            Int32Field::new('finished_at')->optional(),
        ]);
        $model->disableTimestampFields();
    }
}
