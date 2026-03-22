<?php

declare(strict_types=1);

namespace App\Filament\Resources\CustomActivityLogResource\Pages;

use App\Filament\Resources\CustomActivityLogResource;
use Filament\Resources\Pages\ListRecords;

class ListActivitylog extends ListRecords
{
    protected static string $resource = CustomActivityLogResource::class;
}
