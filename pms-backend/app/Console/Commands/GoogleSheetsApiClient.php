<?php

declare(strict_types=1);

namespace App\Console\Commands;

use Carbon\Carbon;
use Carbon\CarbonImmutable;
use Google_Client;
use Google_Service_Sheets;
use Google_Service_Sheets_ClearValuesRequest;
use Google_Service_Sheets_ValueRange;

/** @internal */
final class GoogleSheetsApiClient
{
    private Google_Service_Sheets $sheetsService;

    public function __construct(array $credentials)
    {
        $client = new Google_Client();
        $client->setApplicationName('ClickUp Deals Export Tool');
        $client->setScopes([Google_Service_Sheets::SPREADSHEETS]);
        $client->setAccessType('offline');
        $client->setAuthConfig($credentials);

        $this->sheetsService = new Google_Service_Sheets($client);
    }

    /** @param CarbonImmutable $rawRows */
    public function replaceSheet(string $spreadsheetId, string $sheetName, array $rawRows): void
    {
        $stringRows = [];
        foreach ($rawRows as $row) {
            $newRow = [];
            foreach ($row as $rawValue) {
                $stringValue = $rawValue;
                if ($rawValue instanceof Carbon) {
                    $stringValue = $rawValue->copy()->setTimezone('Asia/Vladivostok')->format('d.m.Y');
                } elseif ($rawValue === null) {
                    $stringValue = '';
                }
                $newRow[] = $stringValue;
            }
            $stringRows[] = $newRow;
        }

        $clearRequest = new Google_Service_Sheets_ClearValuesRequest();
        $this->sheetsService->spreadsheets_values->clear($spreadsheetId, $sheetName, $clearRequest);

        $valueRange = new Google_Service_Sheets_ValueRange();
        $valueRange->setValues($stringRows);
        $options = ['valueInputOption' => 'USER_ENTERED'];
        $this->sheetsService->spreadsheets_values->update($spreadsheetId, "{$sheetName}", $valueRange, $options);
    }
}
