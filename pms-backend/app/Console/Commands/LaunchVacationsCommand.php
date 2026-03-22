<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Enums\TaskType;
use App\Enums\UserSpecialRoleEnum;
use App\Enums\VacationRestrictionType;
use App\Models\Guild;
use App\Models\Project;
use App\Models\Settings;
use App\Models\Task;
use App\Models\User;
use App\Models\Vacations\VacationRestriction;
use App\Models\Vacations\VacationWave;
use Auth;
use Carbon\Carbon;
use DB;
use Generator;
use Illuminate\Console\Command;
use Illuminate\Support\Collection;

class LaunchVacationsCommand extends Command
{
    protected $signature = 'app:launch_vacations';
    protected $description = 'Set up 2026 vacation planning';

    public function handle(): void
    {
        $settings = app(Settings::class);
        Auth::login($settings->cronUser);

        DB::transaction(function (): void {
            $userEmailToId = User::query()->whereNotNull('email')->pluck('id', 'email');

            $vacationProject = Project::getVacationsProject();
            Task::query()
                ->where('project_id', $vacationProject->id)
                ->whereNull('parent_id')
                ->where('name', 'like', '%Vacation%')
                ->where('start_date', '>', new Carbon('2025-12-31'))
                ->update(['type' => TaskType::VACATION]);

            $this->createRestriction(new Carbon('2026-01-01'), new Carbon('2026-01-31'), VacationRestrictionType::WARNING, 'Январь');
            $this->createRestriction(new Carbon('2026-05-01'), new Carbon('2026-05-31'), VacationRestrictionType::WARNING, 'Май');
            $this->createRestriction(new Carbon('2026-12-01'), new Carbon('2026-12-31'), VacationRestrictionType::BAN, 'Декабрь');

            $this->updateGuildsAndUsers($userEmailToId);
            $this->setupSpecialRoles($userEmailToId);
            $this->setupWaves();
        });
    }

    private function setupWaves(): void
    {
        $waves = [
            ['wave_1', new Carbon('2025-12-22'), new Carbon('2026-01-16')],
            ['wave_2', new Carbon('2025-12-23'), new Carbon('2026-01-16')],
            ['wave_3', new Carbon('2025-12-25'), new Carbon('2026-01-16')],
        ];

        $now = Carbon::now();
        $waveNameToUsers = json_decode(file_get_contents($this->getDataPath('waves.json')), true, 512, JSON_THROW_ON_ERROR);

        $waveUserRows = [];
        foreach ($waves as [$name, $startDate, $endDate]) {
            $wave = $this->createWave($startDate, $endDate);
            foreach ($waveNameToUsers[$name] as $user) {
                $waveUserRows[] = [
                    'vacation_wave_id' => $wave->id,
                    'user_id' => $user['id'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }
        DB::table('vacation_wave_users')->insert($waveUserRows);
    }

    private function getDataPath(string $fileName): string
    {
        return sprintf('%s/../../../storage/app/private/vacations/%s', __DIR__, $fileName);
    }

    private function setupSpecialRoles(Collection $userEmailToId): void
    {
        $roleNameToEmails = json_decode(file_get_contents($this->getDataPath('roles.json')), true, 512, JSON_THROW_ON_ERROR);
        $roleNameToRole = [
            'HR' => UserSpecialRoleEnum::HR,
            'HEAD' => UserSpecialRoleEnum::HEAD,
            'DIRECTOR' => UserSpecialRoleEnum::DIRECTOR,
            'C_LEVEL' => UserSpecialRoleEnum::C_LEVEL,
        ];
        $now = Carbon::now();
        $rows = [];
        foreach ($roleNameToEmails as $roleName => $emails) {
            foreach ($emails as $email) {
                $rows[] = [
                    'user_id' => $userEmailToId[$email],
                    'role' => $roleNameToRole[$roleName],
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }
        DB::table('user_special_roles')->insert($rows);
    }

    private function updateGuildsAndUsers(Collection $userEmailToId): void
    {
        $guildNameToId = Guild::query()->pluck('id', 'name');

        foreach ($this->readCsvRows($this->getDataPath('users.tsv'), "\t") as [
            $email,
            $currentEmploymentStartDateString,
            $fullTimeEquivalentString,
            $guildName,
            $isEligibleForVacation,
            $isProductionWorker,
        ]) {
            if ($email === 'email') {
                continue; // skip header
            }

            if (!isset($guildNameToId[$guildName])) {
                $guild = new Guild();
                $guild->name = $guildName;
                $guild->save();
                $guildNameToId[$guild->name] = $guild->id;
            }

            $startDate = ($currentEmploymentStartDateString === '') ? null : Carbon::createFromFormat('d.m.Y', $currentEmploymentStartDateString);
            User::query()
                ->where('id', $userEmailToId[$email])
                ->update([
                    'guild_id' => $guildNameToId[$guildName],
                    'full_time_equivalent' => floatval($fullTimeEquivalentString),
                    'current_employment_start_date' => $startDate,
                    'is_eligible_for_vacation' => $isEligibleForVacation,
                    'is_production_worker' => $isProductionWorker,
                ]);
        }
    }

    /** @return Generator<list<string>> */
    private function readCsvRows(string $path, string $separator): Generator
    {
        $stream = @fopen($path, 'rb');
        try {
            do {
                $row = fgetcsv($stream, separator: $separator);
                if ($row !== false) {
                    yield $row;
                }
            } while ($row !== false);
        } finally {
            @fclose($stream);
        }
    }

    private function createRestriction(Carbon $startDate, Carbon $endDate, VacationRestrictionType $type, string $name): void
    {
        $restriction = new VacationRestriction();
        $restriction->type = $type;
        $restriction->year = 2026;
        $restriction->start_date = $startDate;
        $restriction->end_date = $endDate;
        $restriction->name = $name;
        $restriction->save();
    }

    private function createWave(Carbon $startDate, Carbon $endDate): VacationWave
    {
        $wave = new VacationWave();
        $wave->year_to_plan = 2026;
        $wave->start_date = $startDate;
        $wave->end_date = $endDate;
        $wave->is_active = true;
        $wave->save();

        return $wave;
    }
}
