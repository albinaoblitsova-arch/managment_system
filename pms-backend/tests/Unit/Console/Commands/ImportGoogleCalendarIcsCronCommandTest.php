<?php

declare(strict_types=1);

namespace Tests\Unit\Console\Commands;

use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ImportGoogleCalendarIcsCronCommandTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::deleteDirectory('calendar');
    }

    public function testImport(): void
    {
        $this->assertFalse(Storage::exists('calendar/calendar.ics'));

        $this->artisan('app:cron:import_google_calendar');

        $this->assertTrue(Storage::exists('calendar/calendar.ics'));

        $content = Storage::get('calendar/calendar.ics');
        $this->assertNotNull($content);
    }
}
