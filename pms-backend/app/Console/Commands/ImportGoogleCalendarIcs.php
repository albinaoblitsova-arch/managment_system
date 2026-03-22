<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Services\GoogleCalendarImportService;
use Illuminate\Console\Command;

final class ImportGoogleCalendarIcs extends Command
{
    protected $signature = 'app:cron:import_google_calendar';
    protected $description = 'Import google calendar into the system';

    public function __construct(
        private readonly GoogleCalendarImportService $googleCalendarImportService
    ) {
        parent::__construct();
    }

    public function handle(): void
    {
        $this->googleCalendarImportService->import(config('services.google.calendar_url'));
    }
}
