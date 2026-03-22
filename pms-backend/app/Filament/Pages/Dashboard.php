<?php

declare(strict_types=1);

namespace App\Filament\Pages;

use App\Filament\Resources\ApiTokenResource;
use Filament\Pages\Dashboard as BaseDashboard;

class Dashboard extends BaseDashboard
{
    public function mount(): void
    {
        $this->redirect(ApiTokenResource::getUrl('index'));
    }
}
