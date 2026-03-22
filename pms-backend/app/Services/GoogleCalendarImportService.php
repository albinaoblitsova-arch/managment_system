<?php

declare(strict_types=1);

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

final class GoogleCalendarImportService
{
    private const DIR = 'calendar';

    private const FILE = self::DIR . '/calendar.ics';

    public function import(string $url): void
    {
        $response = Http::get($url);
        if ($response->successful()) {
            $icsContent = $response->body();
            $filteredContent = $this->stripEvents($icsContent);
            $this->saveFile($filteredContent);
        }
    }

    private function stripEvents(string $content): string
    {
        $cutoffDate = Carbon::now()->subMonth();
        $lines = explode("\n", $content);
        $filteredLines = [];
        $insideEvent = false;
        $hasRecurrenceRule = false;
        $eventStartDate = null;
        $eventBuffer = [];

        foreach ($lines as $line) {
            // Начало события
            if (strpos($line, 'BEGIN:VEVENT') === 0) {
                $insideEvent = true;
                $hasRecurrenceRule = false;
                $eventStartDate = null;
                $eventBuffer = [$line];
                continue;
            }

            // Конец события
            if (strpos($line, 'END:VEVENT') === 0) {
                $insideEvent = false;
                $eventBuffer[] = $line;

                // Сохраняем событие, если оно имеет правило повторения или если оно не слишком старое
                if ($hasRecurrenceRule || ($eventStartDate && $eventStartDate->isAfter($cutoffDate))) {
                    foreach ($eventBuffer as $bufferedLine) {
                        $filteredLines[] = $bufferedLine;
                    }
                }
                continue;
            }

            if ($insideEvent) {
                $eventBuffer[] = $line;

                // - Проверка на правило повторения -
                // DTSTART;TZID=Asia/Vladivostok:20250225T113000
                // DTEND;TZID=Asia/Vladivostok:20250225T120000
                // RRULE:FREQ=WEEKLY;BYDAY=FR,MO,TH,TU,WE
                //
                // Это фронтовый дейли, например => 2025 02 25 T113000
                // событие было создано явно больше чем месяц назад, но у него RRULE стоит, поэтому его нужно сохранить
                if (strpos($line, 'RRULE:') === 0) {
                    $hasRecurrenceRule = true;
                    continue;
                }
                if (strpos($line, 'DTSTART') === 0) {
                    $eventStartDate = $this->parseDTStart($line);
                }
            } else {
                $filteredLines[] = $line;
            }
        }

        return implode("\n", $filteredLines);
    }

    private function parseDTStart(string $line): ?Carbon
    {
        $parts = explode(':', $line);
        if (count($parts) !== 2) {
            return null;
        }

        $parameters = $parts[0];
        $value = trim($parts[1]);

        $isDate = strpos($parameters, 'VALUE=DATE') !== false;

        $tzid = null;
        if (preg_match('/TZID=([^;]+)/', $parameters, $matches)) {
            $tzid = $matches[1];
        }

        if ($isDate) {
            return Carbon::createFromFormat('Ymd', $value);
        }
        $isUTC = substr($value, -1) === 'Z';
        if ($isUTC) {
            $value = substr($value, 0, -1);
            return Carbon::createFromFormat('YmdHis', str_replace('T', '', $value), 'UTC');
        }

        $timezone = $tzid;
        return Carbon::createFromFormat('YmdHis', str_replace('T', '', $value), $timezone);
    }

    private function saveFile(string $content): void
    {
        if (!Storage::exists(self::DIR)) {
            Storage::makeDirectory(self::DIR);
        }
        Storage::put(self::FILE, $content);
    }
}
