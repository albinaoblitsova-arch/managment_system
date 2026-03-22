<?php

declare(strict_types=1);

namespace Tests\Unit\Http;

use App\Models\User;
use Storage;
use Tests\TestCase;

class CalendarControllerTest extends TestCase
{
    private const VALID_PERSONAL_ACCESS_TOKEN = 'valid_personal_access_token';
    private const CALENDAR_PATH_DIRECTORY = 'calendar';

    protected function setUp(): void
    {
        parent::setUp();

        User::factory()->create([
            'personal_access_token' => self::VALID_PERSONAL_ACCESS_TOKEN,
        ]);
    }

    public function testSuccessfulResponse(): void
    {
        $this->artisan('app:cron:import_google_calendar');
        $response = $this->get('/calendar.ics?personal_access_token=' . self::VALID_PERSONAL_ACCESS_TOKEN);
        $response->assertStatus(200);
        $this->assertNotNull($response->getContent());
    }

    public function testMissingServiceToken(): void
    {
        $response = $this->get('/calendar.ics');
        $response->assertStatus(401);
    }

    public function testInvalidServiceToken(): void
    {
        $response = $this->get('/calendar.ics?personal_access_token=invalid_token');
        $response->assertStatus(401);
    }

    public function testCalendarNotFound(): void
    {
        Storage::deleteDirectory(self::CALENDAR_PATH_DIRECTORY);
        $response = $this->get('/calendar.ics?personal_access_token=' . self::VALID_PERSONAL_ACCESS_TOKEN);
        $response->assertStatus(404);
    }
}
