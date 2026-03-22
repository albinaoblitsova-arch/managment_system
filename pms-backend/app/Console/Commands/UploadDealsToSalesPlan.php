<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\HasOne;
use LogicException;
use Str;

use function base64_decode;
use function config;
use function implode;
use function is_array;
use function json_decode;
use function preg_replace;
use function sort;
use function sprintf;
use function strtolower;

class UploadDealsToSalesPlan extends Command
{
    protected $signature = 'app:upload-deals-to-sales-plan';
    protected $description = 'Upload active deals to sales plan google spreadsheet';

    private array $usersById = [];

    public function handle(): void
    {
        $googleSheetsSpreadsheetId = config('services.google.deals.spreadsheet_id');
        $googleSheetsApiClient = $this->makeGoogleSheetsApiClient();
        if ($googleSheetsSpreadsheetId === null || $googleSheetsApiClient === null) {
            throw new LogicException('Attempt to export deals without proper environment setup');
        }

        $space = Space::query()
            ->withoutGlobalScope('spaceAccessible')
            ->where('name', 'Administration')
            ->firstOrFail();

        $project = Project::query()
            ->withoutGlobalScope('projectAccessible')
            ->where('space_id', $space->id)
            ->where('name', 'Deals')
            ->firstOrFail();

        /** @var Collection<Task> $tasks */
        $tasks = $project->tasks()
            ->withoutGlobalScope('taskAccessible')
            ->whereNull('parent_id')
            ->whereNull('deleted_at')
            ->where('status', '<>', 'CLOSED')
            ->with(['lastComment' => function (HasOne $query) {
                $query
                    ->withoutGlobalScope('commentAccessible')
                    ->with('author');
            }])
            ->get()
            ->sortBy(function (Task $task) {
                return [
                    self::normalizeTaskStatus($task->status),
                    $task->due_date,
                    $task->name,
                ];
            });

        $headers = [
            'Deal',
            'Status',
            'Due Date',
            'Created At',
            'Updated At',
            'Client Novelty',
            'Contacts',
            'Fail Reason',
            'Outcome',
            'Project Novelty',
            'Project Type',
            'Salesman',
            'Source',
            'Last Comment Date',
            'Last Comment Author',
            'Last Comment',
        ];

        $warning = 'Этот лист заполняется программой автоматически, не пытайтесь редактировать данные вручную! Время последнего обновления: %s VLAT';
        $rows = [
            [sprintf($warning, Carbon::now('Asia/Vladivostok')->format('H:i:s d.m.Y'))],
            $headers,
        ];

        foreach ($tasks as $task) {
            $comment = $task->lastComment;

            $salesmanNames = [];
            foreach (($task->cf_people_salesman ?? []) as $userId) {
                $salesmanNames[] = $this->getUserById((int)$userId)->name;
            }
            sort($salesmanNames);
            $salesmanValue = implode(', ', $salesmanNames);

            $rows[] = [
                trim($task->name),
                self::normalizeTaskStatus($task->status),
                $task->due_date,
                $task->created_at,
                $task->updated_at,
                $task->cf_dropdown_client_novelty,
                '',
                $task->cf_dropdown_fail_reason,
                $task->cf_dropdown_outcome,
                $task->cf_dropdown_project_novelty,
                $task->cf_dropdown_project_type,
                $salesmanValue,
                $task->cf_dropdown_source,
                $comment?->datetime,
                $comment?->author->name,
                $comment?->text,
            ];
        }

        $googleSheetsApiClient->replaceSheet($googleSheetsSpreadsheetId, 'Deals', $rows);
    }

    private function makeGoogleSheetsApiClient(): ?GoogleSheetsApiClient
    {
        $credentialsBase64Json = config('services.google.deals.credentials_base64_json');
        if ($credentialsBase64Json === null) {
            return null;
        }

        $credentialsJson = base64_decode($credentialsBase64Json, strict: true);
        if ($credentialsJson === false) {
            return null;
        }

        $credentials = json_decode($credentialsJson, true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($credentials)) {
            return null;
        }

        return new GoogleSheetsApiClient($credentials);
    }

    private function getUserById(int $id): User
    {
        if (!isset($this->usersById[$id])) {
            $this->usersById[$id] = User::findOrFail($id);
        }
        return $this->usersById[$id];
    }

    private static function normalizeTaskStatus(string $rawStatus): string
    {
        return Str::headline(strtolower(trim(preg_replace('/^\d\./', '', $rawStatus))));
    }
}
