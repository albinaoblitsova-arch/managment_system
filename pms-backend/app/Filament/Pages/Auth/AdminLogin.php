<?php

declare(strict_types=1);

namespace App\Filament\Pages\Auth;

use Filament\Pages\SimplePage;
use Illuminate\Contracts\Support\Htmlable;

class AdminLogin extends SimplePage
{
    protected static string $view = 'filament.pages.auth.admin-login';

    public function getTitle(): Htmlable|string
    {
        return __('filament-panels::pages/auth/login.title');
    }

    public function getHeading(): Htmlable|string
    {
        return __('filament-panels::pages/auth/login.heading');
    }

    public function mount(): void
    {
        if (auth()->check()) {
            $this->redirect(filament()->getUrl());
        }
    }

    public function redirectToGoogle(): void
    {
        $this->redirect(route('admin.auth.redirect'));
    }
}
