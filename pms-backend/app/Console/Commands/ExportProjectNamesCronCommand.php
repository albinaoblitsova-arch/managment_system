<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\Settings;
use App\Services\ProjectNameExportService;
use Auth;
use Illuminate\Console\Command;

class ExportProjectNamesCronCommand extends Command
{
    protected $signature = 'app:cron:export_project_names';
    protected $description = 'Export folder and project names to JSON file';

    public function __construct(
        private readonly ProjectNameExportService $projectNameExportService
    ) {
        parent::__construct();
    }

    public function handle(): void
    {
        $settings = app(Settings::class);
        Auth::login($settings->cronUser);
        $this->projectNameExportService->export();
    }
}
