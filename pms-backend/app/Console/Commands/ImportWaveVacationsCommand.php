<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Enums\TaskStatus;
use App\Enums\TaskType;
use App\GraphQL\Tasks\CreateTask\CreateTaskDTO;
use App\Models\Project;
use App\Models\Settings;
use App\Models\User;
use App\Services\SpecialTaskService;
use Auth;
use Carbon\Carbon;
use DB;
use Illuminate\Console\Command;

class ImportWaveVacationsCommand extends Command
{
    protected $signature = 'app:import_wave';
    protected $description = 'Import wave for 2026 vacation planning';

    public function handle(): void
    {
        $settings = app(Settings::class);
        Auth::login($settings->cronUser);

        DB::transaction(function (): void {
            $data = json_decode(file_get_contents($this->getDataPath('wave_1.json')), true, 512, JSON_THROW_ON_ERROR);
            $project = Project::getVacationsProject();

            $service = app(SpecialTaskService::class);
            $userByEmail = User::query()->whereNotNull('email')->get()->keyBy('email');
            foreach ($data as $userEmail => $dates) {
                $user = $userByEmail[$userEmail];

                foreach ($dates as ['start_date' => $startDate, 'end_date' => $endDate]) {
                    $dto = new CreateTaskDTO([
                        'start_date' => Carbon::createFromFormat('d.m.Y', "{$startDate}.2026")->startOfDay(),
                        'due_date' => Carbon::createFromFormat('d.m.Y', "{$endDate}.2026")->startOfDay(),
                        'status' => TaskStatus::Open->value,
                        'project_id' => $project->id,
                        'author_id' => $user->id,
                        'is_bug_on_prod' => false,
                        'type' => TaskType::VACATION,
                    ]);
                    $service->createVacation($dto, $user);
                }
            }
        });
    }

    private function getDataPath(string $fileName): string
    {
        return sprintf('%s/../../../storage/app/private/vacations/%s', __DIR__, $fileName);
    }
}
