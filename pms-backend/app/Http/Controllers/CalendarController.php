<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;

class CalendarController extends Controller
{
    public function getCalendar(Request $request): Response
    {
        $uniqueCode = $request->query('personal_access_token');

        if (!$uniqueCode) {
            return response(status: 401);
        }

        $user = User::where('personal_access_token', $uniqueCode)->first();

        if (!$user) {
            return response(status: 401);
        }

        if (!Storage::exists('calendar/calendar.ics')) {
            return response(status: 404);
        }

        $calendarContent = Storage::get('calendar/calendar.ics');

        return response($calendarContent)
            ->header('Content-Type', 'text/calendar; charset=utf-8')
            ->header('Content-Disposition', 'attached; filename="calendar.ics"');
    }
}
