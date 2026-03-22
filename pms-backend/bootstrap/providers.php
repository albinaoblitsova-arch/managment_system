<?php

declare(strict_types=1);

use App\Database\FeipDatabaseServiceProvider;
use App\Providers\AppServiceProvider;
use App\Providers\Filament\AdminPanelProvider;

return [
    FeipDatabaseServiceProvider::class,
    AppServiceProvider::class,
    AdminPanelProvider::class,
];
