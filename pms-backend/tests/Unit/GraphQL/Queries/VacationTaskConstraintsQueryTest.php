<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use App\Enums\TaskStatus;
use App\Enums\TaskType;
use App\Enums\UserSpecialRoleEnum;
use App\Enums\VacationRestrictionType;
use App\Models\Guild;
use App\Models\Project;
use App\Models\Space;
use App\Models\Task;
use App\Models\User;
use App\Models\UserSpecialRole;
use App\Models\Vacations\VacationRestriction;
use App\Models\Vacations\VacationWave;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;
use Tests\Unit\GraphQL\Mutations\Services\VacationTaskTestService;

class VacationTaskConstraintsQueryTest extends TestCase
{
    private TaskTestService $taskTestService;
    private VacationTaskTestService $vacationTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
        $this->vacationTestService = app(VacationTaskTestService::class);
    }

    public function testMustBeAuthenticated(): void
    {
        $parameters = $this->makeQueryParameters(null);
        $this->postJson('/graphql', $parameters)->assertStatus(401);
    }

    public function testSmoke(): void
    {
        $this->authenticate();
        Carbon::setTestNow(Carbon::createFromDate(2025, 2, 1));
        $response = $this->postJson('/graphql', $this->makeQueryParameters(null));

        $response->assertStatus(200)->assertJsonStructure([
            'data' => [
                'vacationTaskConstraints' => [
                    'user' => ['id'],
                    'days_left_this_year',
                    'days_left_next_year',
                    'permissions',
                    'ranges' => [[
                        'start_date',
                        'end_date',
                        'type',
                    ]],
                    'vacation_days_remaining_in_months_this_year',
                    'vacation_days_remaining_in_months_next_year' => [[
                        'month',
                        'remaining_days',
                    ]],
                ],
            ],
        ]);
    }

    public function testRangesAreSortedAndSquashed(): void
    {
        $this->authenticate();

        Carbon::setTestNow(Carbon::createFromDate(2025, 2, 1));

        $c = function (int $y, int $m, int $d): Carbon {
            return Carbon::createFromDate($y, $m, $d);
        };

        $test = function (VacationRestrictionType $type, string $expectedType) use ($c): void {
            $this->createVacationRestriction(2025, $c(2025, 5, 1), $c(2025, 6, 1), $type);
            $this->createVacationRestriction(2025, $c(2025, 3, 15), $c(2025, 4, 15), $type);
            $this->createVacationRestriction(2025, $c(2025, 3, 1), $c(2025, 4, 1), $type);
            $this->createVacationRestriction(2025, $c(2025, 2, 10), $c(2025, 2, 28), $type);

            $this->assertRanges([
                ['2025-01-01', '2025-01-31', 'BANNED_OTHER_REASONS_GREY'],
                ['2025-02-01', '2025-02-09', 'ALLOWED'],
                ['2025-02-10', '2025-04-15', $expectedType],
                ['2025-04-16', '2025-04-30', 'ALLOWED'],
                ['2025-05-01', '2025-06-01', $expectedType],
                ['2025-06-02', '2025-12-31', 'ALLOWED'],
                ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
            ]);
            $this->dropRestrictions();
        };

        $test(VacationRestrictionType::BAN, 'BANNED_OTHER_REASONS_GREY');
        $test(VacationRestrictionType::WARNING, 'ALLOWED_WITH_WARNING');
    }

    public function testRangesAreMerged(): void
    {
        $this->authenticate();

        Carbon::setTestNow(Carbon::createFromDate(2025, 2, 1));

        $c = function (int $y, int $m, int $d): Carbon {
            return Carbon::createFromDate($y, $m, $d);
        };

        $this->createVacationRestriction(2025, $c(2025, 4, 1), $c(2025, 9, 1), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2025, $c(2025, 3, 10), $c(2025, 4, 10), VacationRestrictionType::WARNING);
        $this->createVacationRestriction(2025, $c(2025, 8, 20), $c(2025, 9, 20), VacationRestrictionType::WARNING);
        $this->assertRanges([
            ['2025-01-01', '2025-01-31', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-02-01', '2025-03-09', 'ALLOWED'],
            ['2025-03-10', '2025-03-31', 'ALLOWED_WITH_WARNING'],
            ['2025-04-01', '2025-09-01', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-09-02', '2025-09-20', 'ALLOWED_WITH_WARNING'],
            ['2025-09-21', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        $this->dropRestrictions();

        $this->createVacationRestriction(2025, $c(2025, 4, 1), $c(2025, 9, 1), VacationRestrictionType::WARNING);
        $this->createVacationRestriction(2025, $c(2025, 3, 10), $c(2025, 4, 10), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2025, $c(2025, 8, 20), $c(2025, 9, 20), VacationRestrictionType::BAN);
        $this->assertRanges([
            ['2025-01-01', '2025-01-31', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-02-01', '2025-03-09', 'ALLOWED'],
            ['2025-03-10', '2025-04-10', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-04-11', '2025-08-19', 'ALLOWED_WITH_WARNING'],
            ['2025-08-20', '2025-09-20', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-09-21', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        $this->dropRestrictions();

        $this->createVacationRestriction(2025, $c(2025, 4, 1), $c(2025, 4, 30), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2025, $c(2025, 6, 1), $c(2025, 6, 30), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2025, $c(2025, 8, 1), $c(2025, 8, 31), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2025, $c(2025, 3, 1), $c(2025, 10, 31), VacationRestrictionType::WARNING);
        $this->assertRanges([
            ['2025-01-01', '2025-01-31', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-02-01', '2025-02-28', 'ALLOWED'],
            ['2025-03-01', '2025-03-31', 'ALLOWED_WITH_WARNING'],
            ['2025-04-01', '2025-04-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-05-01', '2025-05-31', 'ALLOWED_WITH_WARNING'],
            ['2025-06-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-07-31', 'ALLOWED_WITH_WARNING'],
            ['2025-08-01', '2025-08-31', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-09-01', '2025-10-31', 'ALLOWED_WITH_WARNING'],
            ['2025-11-01', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        $this->dropRestrictions();

        $this->createVacationRestriction(2025, $c(2025, 3, 1), $c(2025, 8, 1), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2025, $c(2025, 3, 20), $c(2025, 4, 20), VacationRestrictionType::WARNING);
        $this->createVacationRestriction(2025, $c(2025, 7, 1), $c(2025, 9, 1), VacationRestrictionType::WARNING);
        $this->assertRanges([
            ['2025-01-01', '2025-01-31', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-02-01', '2025-02-28', 'ALLOWED'],
            ['2025-03-01', '2025-08-01', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-08-02', '2025-09-01', 'ALLOWED_WITH_WARNING'],
            ['2025-09-02', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        $this->dropRestrictions();
    }

    public function testWaveConstraints(): void
    {
        Carbon::setTestNow(Carbon::createFromDate(2025, 11, 11));
        $passedWave = $this->createVacationWave(2026, Carbon::createFromDate(2025, 11, 1), Carbon::createFromDate(2025, 11, 7));
        $ongoingWave = $this->createVacationWave(2026, Carbon::createFromDate(2025, 11, 8), Carbon::createFromDate(2025, 11, 14));
        $futureWave = $this->createVacationWave(2026, Carbon::createFromDate(2025, 11, 15), Carbon::createFromDate(2025, 11, 21));

        $nextYearUnavailableRanges = [
            ['2025-01-01', '2025-11-10', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-11-11', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ];
        $nextYearAvailableRanges = [
            ['2025-01-01', '2025-11-10', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-11-11', '2026-12-31', 'ALLOWED'],
        ];

        $user = $this->authenticate();
        $this->assertRanges($nextYearUnavailableRanges);

        $this->addUserToVacationWave($user, $passedWave);
        $this->assertRanges($nextYearAvailableRanges);

        $this->deactivateVacationWave($passedWave);
        $this->assertRanges($nextYearUnavailableRanges);

        $this->addUserToVacationWave($user, $futureWave);
        $this->assertRanges($nextYearUnavailableRanges);

        $this->addUserToVacationWave($user, $ongoingWave);
        $this->assertRanges($nextYearAvailableRanges);
    }

    public function testBannedRanges(): void
    {
        $this->authenticate();

        Carbon::setTestNow(Carbon::createFromDate(2025, 7, 1));

        $c = function (int $y, int $m, int $d): Carbon {
            return Carbon::createFromDate($y, $m, $d);
        };

        $this->createVacationRestriction(2025, $c(2025, 6, 1), $c(2025, 6, 30), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2026, $c(2026, 1, 1), $c(2026, 2, 1), VacationRestrictionType::BAN);
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        $this->dropRestrictions();

        $this->createVacationRestriction(2025, $c(2025, 6, 1), $c(2025, 7, 25), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2025, $c(2025, 8, 15), $c(2025, 9, 15), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2025, $c(2025, 12, 1), $c(2026, 1, 15), VacationRestrictionType::BAN);
        $this->assertRanges([
            ['2025-01-01', '2025-07-25', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-26', '2025-08-14', 'ALLOWED'],
            ['2025-08-15', '2025-09-15', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-09-16', '2025-11-30', 'ALLOWED'],
            ['2025-12-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        $this->dropRestrictions();

        $this->createVacationRestriction(2025, $c(2025, 5, 1), $c(2025, 5, 31), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2025, $c(2025, 7, 1), $c(2025, 7, 20), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2025, $c(2025, 12, 1), $c(2025, 12, 31), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2026, $c(2026, 2, 1), $c(2026, 2, 28), VacationRestrictionType::BAN);
        $this->assertRanges([
            ['2025-01-01', '2025-07-20', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-21', '2025-11-30', 'ALLOWED'],
            ['2025-12-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        $this->dropRestrictions();

        $this->createVacationRestriction(2025, $c(2025, 7, 1), $c(2026, 12, 31), VacationRestrictionType::BAN);
        $this->assertRanges([['2025-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY']]);
    }

    public function testRedRanges(): void
    {
        $largeGuild = Guild::factory()->create();
        $smallGuild = Guild::factory()->create();

        $userFactory = User::factory();
        $users = new Collection();
        for ($i = 12; $i-- > 0;) {
            $users->add($userFactory->create(['full_time_equivalent' => 1.0, 'guild_id' => null]));
        }
        $largeGuildUsers = $users->pop(8);
        User::query()->whereIn('id', $largeGuildUsers->pluck('id'))->update([
            'guild_id' => $largeGuild->id,
            'full_time_equivalent' => 0.8,
        ]);
        $smallGuildUsers = $users->pop(2);
        User::query()->whereIn('id', $smallGuildUsers->pluck('id'))->update(['guild_id' => $smallGuild->id]);

        UserSpecialRole::query()->delete();
        $directorUser = $this->vacationTestService->assignRole($users->pop(), UserSpecialRoleEnum::DIRECTOR);
        $cLevelUser = $this->vacationTestService->assignRole($users->pop(), UserSpecialRoleEnum::C_LEVEL);

        $c = function (int $y, int $m, int $d): Carbon {
            return Carbon::createFromDate($y, $m, $d);
        };

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $createVacation = function (User $forUser, Carbon $startDate, Carbon $dueDate) use ($publicProject): Task {
            return $this->createVacation($publicProject, $forUser, $startDate, $dueDate);
        };

        Carbon::setTestNow(Carbon::createFromDate(2025, 7, 1));
        $smallGuildVacationUser = $smallGuildUsers[0];
        $createVacation($smallGuildVacationUser, $c(2025, 3, 1), $c(2025, 3, 7)); // overshadowed by grey
        $createVacation($smallGuildVacationUser, $c(2025, 9, 1), $c(2025, 9, 14)); // creates a conflict
        $largeGuildVacationUser = $largeGuildUsers[0];
        $createVacation($largeGuildVacationUser, $c(2025, 8, 1), $c(2025, 8, 28));
        $createVacation($directorUser, $c(2025, 7, 15), $c(2025, 7, 21));
        $createVacation($cLevelUser, $c(2025, 11, 1), $c(2025, 11, 7));

        $assignToGuild = function (User $user, Guild $guild): void {
            $user->guild_id = $guild->id;
            $user->save();
        };

        $setFTE = function (User $user, float $fte): void {
            $user->full_time_equivalent = $fte;
            $user->save();
        };

        $user = $this->authenticate();

        // -- SMALL GUILD TEST --
        $assignToGuild($user, $smallGuild);
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-08-31', 'ALLOWED'],
            ['2025-09-01', '2025-09-14', 'BANNED_GUILD_CONFLICTS_RED'],
            ['2025-09-15', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        // small guilds are limited to 1 person on vacation at a time, total FTE doesn't matter
        $setFTE($user, 0.2);
        $setFTE($smallGuildVacationUser, 0.1);
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-08-31', 'ALLOWED'],
            ['2025-09-01', '2025-09-14', 'BANNED_GUILD_CONFLICTS_RED'],
            ['2025-09-15', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);

        // -- LARGE GUILD TEST --
        $assignToGuild($user, $largeGuild);
        $setFTE($user, 1.0); // 8 * 0.8 + 1, max allowed vacation FTE = 1.48 -> rounded to 1
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-07-31', 'ALLOWED'],
            ['2025-08-01', '2025-08-28', 'BANNED_GUILD_CONFLICTS_RED'],
            ['2025-08-29', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        // increasing total FTE can help fit the user in: (4*0.9+4*0.8+1)*0.2 = 1.56 -> rounded to 2
        for ($i = 0; $i < 4; ++$i) {
            $setFTE($largeGuildUsers[$i], 0.9);
        }
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        // lowering total guild FTE makes it impossible for 2 ppl to have a vacation at the same time
        // (3*0.9+4*0.8+1)*0.2 = 1.38 -> rounded to 1
        $userThatIsAboutToMoveGuilds = $largeGuildUsers[1];
        $assignToGuild($userThatIsAboutToMoveGuilds, $smallGuild);
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-07-31', 'ALLOWED'],
            ['2025-08-01', '2025-08-28', 'BANNED_GUILD_CONFLICTS_RED'],
            ['2025-08-29', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        // lowering FTE of user already on vacation helps fit another small-FTE user:
        // (0.5+2*0.9+4*0.8+0.5)*0.2 = 1.38 -> rounded to 1, but 0.5+0.5=1, so it fits
        $setFTE($largeGuildVacationUser, 0.5);
        $setFTE($user, 0.5);
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        // check that we consider the total FTE of users on vacation, not just the first/last one
        $secondLargeGuildVacationUser = $largeGuildUsers[2];
        $setFTE($secondLargeGuildVacationUser, 0.5); // max FTE = (5+0.5+0.5+0.7) * 0.2 = 1.34 -> rounded to 1
        $createVacation($secondLargeGuildVacationUser, $c(2025, 8, 14), $c(2025, 8, 28));
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-08-13', 'ALLOWED'],
            ['2025-08-14', '2025-08-28', 'BANNED_GUILD_CONFLICTS_RED'],
            ['2025-08-29', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);

        // -- SPECIAL ROLES TEST --
        $this->vacationTestService->assignRole($user, UserSpecialRoleEnum::HEAD); // HEAD role is not special enough: nothing changes
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-08-13', 'ALLOWED'],
            ['2025-08-14', '2025-08-28', 'BANNED_GUILD_CONFLICTS_RED'],
            ['2025-08-29', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);

        $directorAndCLevelRanges = [
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-07-14', 'ALLOWED'],
            ['2025-07-15', '2025-07-21', 'BANNED_GUILD_CONFLICTS_RED'],
            ['2025-07-22', '2025-08-13', 'ALLOWED'],
            ['2025-08-14', '2025-08-28', 'BANNED_GUILD_CONFLICTS_RED'],
            ['2025-08-29', '2025-10-31', 'ALLOWED'],
            ['2025-11-01', '2025-11-07', 'BANNED_GUILD_CONFLICTS_RED'],
            ['2025-11-08', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ];
        $this->vacationTestService->assignRole($user, UserSpecialRoleEnum::DIRECTOR); // DIRECTOR and C-LEVEL vacations are now excluded
        $this->assertRanges($directorAndCLevelRanges);
        $this->vacationTestService->assignRole($user, UserSpecialRoleEnum::C_LEVEL); // C-LEVEL role behaves the same as DIRECTOR role
        $this->assertRanges($directorAndCLevelRanges);
    }

    public function testWarningRanges(): void
    {
        $this->authenticate();

        Carbon::setTestNow(Carbon::createFromDate(2025, 7, 1));

        $c = function (int $y, int $m, int $d): Carbon {
            return Carbon::createFromDate($y, $m, $d);
        };

        $this->createVacationRestriction(2025, $c(2025, 6, 1), $c(2025, 6, 30), VacationRestrictionType::WARNING);
        $this->createVacationRestriction(2026, $c(2026, 1, 1), $c(2026, 2, 1), VacationRestrictionType::WARNING);
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        $this->dropRestrictions();

        $this->createVacationRestriction(2025, $c(2025, 6, 1), $c(2025, 7, 25), VacationRestrictionType::WARNING);
        $this->createVacationRestriction(2025, $c(2025, 8, 15), $c(2025, 9, 15), VacationRestrictionType::WARNING);
        $this->createVacationRestriction(2025, $c(2025, 12, 1), $c(2026, 1, 15), VacationRestrictionType::WARNING);
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-07-25', 'ALLOWED_WITH_WARNING'],
            ['2025-07-26', '2025-08-14', 'ALLOWED'],
            ['2025-08-15', '2025-09-15', 'ALLOWED_WITH_WARNING'],
            ['2025-09-16', '2025-11-30', 'ALLOWED'],
            ['2025-12-01', '2025-12-31', 'ALLOWED_WITH_WARNING'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        $this->dropRestrictions();

        $this->createVacationRestriction(2025, $c(2025, 5, 1), $c(2025, 5, 31), VacationRestrictionType::WARNING);
        $this->createVacationRestriction(2025, $c(2025, 7, 1), $c(2025, 7, 20), VacationRestrictionType::WARNING);
        $this->createVacationRestriction(2025, $c(2025, 12, 1), $c(2025, 12, 31), VacationRestrictionType::WARNING);
        $this->createVacationRestriction(2026, $c(2026, 2, 1), $c(2026, 2, 28), VacationRestrictionType::WARNING);
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-07-20', 'ALLOWED_WITH_WARNING'],
            ['2025-07-21', '2025-11-30', 'ALLOWED'],
            ['2025-12-01', '2025-12-31', 'ALLOWED_WITH_WARNING'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
        $this->dropRestrictions();

        $this->createVacationRestriction(2025, $c(2025, 7, 1), $c(2026, 12, 31), VacationRestrictionType::WARNING);
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-12-31', 'ALLOWED_WITH_WARNING'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
    }

    public function testVacationDaysLeft(): void
    {
        Carbon::setTestNow(Carbon::createFromDate(2025, 7, 1));

        $c = function (int $y, int $m, int $d): Carbon {
            return Carbon::createFromDate($y, $m, $d);
        };

        $publicSpace = Space::factory()->create(['is_private' => false]);
        $publicProject = Project::factory()->create(['space_id' => $publicSpace->id, 'is_private' => false]);
        $createVacation = function (User $forUser, Carbon $startDate, Carbon $dueDate) use ($publicProject): Task {
            return $this->createVacation($publicProject, $forUser, $startDate, $dueDate);
        };

        $checkDays = function (int $daysLeftThisYear, int $daysLeftNextYear): void {
            $response = $this->postJson('/graphql', $this->makeQueryParameters(null))->assertStatus(200);
            $data = $response->json()['data']['vacationTaskConstraints'];
            $this->assertEquals($daysLeftThisYear, $data['days_left_this_year']);
            $this->assertEquals($daysLeftNextYear, $data['days_left_next_year']);
        };

        $user = $this->authenticate();
        $checkDays(28, 28);

        $vacationAugust = $createVacation($user, $c(2025, 8, 1), $c(2025, 8, 10));
        $checkDays(18, 28);

        $vacationDecJan = $createVacation($user, $c(2025, 12, 30), $c(2026, 1, 10));
        $checkDays(16, 18);

        $createVacation($user, $c(2025, 5, 2), $c(2025, 5, 20));
        $checkDays(-3, 18);

        $this->updateVacationTask($vacationDecJan, 'CLOSED');
        $checkDays(-3, 18);
        $this->updateVacationTask($vacationAugust, 'CLOSED');
        $checkDays(-3, 18);
        $this->updateVacationTask($vacationDecJan, 'OPEN');
        $checkDays(-3, 18);
    }

    public function testNewEmploymentBan(): void
    {
        $user = $this->authenticate();

        Carbon::setTestNow(Carbon::createFromDate(2025, 7, 1));

        $c = function (int $y, int $m, int $d): Carbon {
            return Carbon::createFromDate($y, $m, $d)->startOfDay();
        };

        $setEmploymentStartDate = function (User $user, ?Carbon $employmentStartDate): void {
            $user->current_employment_start_date = $employmentStartDate;
            $user->save();
        };

        $setEmploymentStartDate($user, null);
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);

        $setEmploymentStartDate($user, $c(2025, 1, 1));
        $this->assertRanges([
            ['2025-01-01', '2025-06-30', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-01', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);

        $setEmploymentStartDate($user, $c(2025, 1, 2));
        $this->assertRanges([
            ['2025-01-01', '2025-07-01', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-07-02', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);

        $setEmploymentStartDate($user, $c(2025, 2, 1));
        $this->assertRanges([
            ['2025-01-01', '2025-07-31', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-08-01', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);

        $setEmploymentStartDate($user, $c(2025, 6, 10));
        $this->assertRanges([
            ['2025-01-01', '2025-12-09', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-12-10', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);

        $setEmploymentStartDate($user, $c(2025, 7, 1));
        $this->assertRanges([
            ['2025-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
    }

    public function testPermissions(): void
    {
        $otherUser = User::factory()->create();
        $user = $this->authenticate();

        Carbon::setTestNow(Carbon::createFromDate(2025, 7, 1));

        $checkPermissions = function (User $user, ?UserSpecialRoleEnum $role, ?User $forUser, array $expectedPermissions): void {
            $this->vacationTestService->assignRole($user, $role);
            $response = $this->postJson('/graphql', $this->makeQueryParameters($forUser->id ?? null))->assertStatus(200);
            $actualPermissions = $response->json()['data']['vacationTaskConstraints']['permissions'];
            $this->assertEqualsCanonicalizing($expectedPermissions, $actualPermissions);
        };

        $checkPermissions($user, null, null, []);

        $checkPermissions($user, UserSpecialRoleEnum::HEAD, null, ['IGNORE_BANNED_GUILD_CONFLICTS_RED']);
        $checkPermissions($user, UserSpecialRoleEnum::DIRECTOR, null, ['IGNORE_BANNED_GUILD_CONFLICTS_RED']);
        $checkPermissions($user, UserSpecialRoleEnum::C_LEVEL, null, ['IGNORE_BANNED_GUILD_CONFLICTS_RED']);
        $hrPermissions = [
            'CAN_CREATE_FOR_OTHER_PEOPLE',
            'CAN_UPDATE_FOR_OTHER_PEOPLE',
            'EXCEED_DAYS_LEFT',
            'EXCEED_REMAINING_DAYS_IN_MONTH',
            'IGNORE_BANNED_GUILD_CONFLICTS_RED',
            'IGNORE_BANNED_OTHER_REASONS_GREY',
        ];
        $checkPermissions($user, UserSpecialRoleEnum::HR, null, $hrPermissions);
        $checkPermissions($user, UserSpecialRoleEnum::HR, $otherUser, $hrPermissions);
    }

    public function testDisallowedStatuses(): void
    {
        $user = $this->authenticate();

        Carbon::setTestNow(Carbon::createFromDate(2025, 7, 1));

        $check = function (User $user, ?UserSpecialRoleEnum $role, array $expectedDisallowedStatuses): void {
            $this->vacationTestService->assignRole($user, $role);
            $response = $this->postJson('/graphql', $this->makeQueryParameters($forUser->id ?? null))->assertStatus(200);
            $constraints = $response->json()['data']['vacationTaskConstraints'];
            $this->assertEqualsCanonicalizing($expectedDisallowedStatuses, $constraints['disallowed_statuses']);
        };
        $check($user, null, ['APPROVED', 'EXECUTED']);
        $check($user, UserSpecialRoleEnum::HR, []);
    }

    public function testQueryForOtherUser(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $otherUserGuildMate = User::factory()->create();
        $smallGuild = Guild::factory()->create();
        User::query()->whereIn('id', [$otherUser->id, $otherUserGuildMate->id])->update(['guild_id' => $smallGuild->id]);

        $this->vacationTestService->createVacationsProject();

        Carbon::setTestNow(Carbon::createFromDate(2025, 7, 1));

        $getConstraints = function (?User $forUser): array {
            $json = $this->postJson('/graphql', $this->makeQueryParameters($forUser->id ?? null))->assertStatus(200)->json();
            return $json['data']['vacationTaskConstraints'];
        };

        $checkDisallowed = function (User $user, User $otherUser, ?UserSpecialRoleEnum $role): void {
            $this->vacationTestService->assignRole($user, $role);
            $json = $this->postJson('/graphql', $this->makeQueryParameters($otherUser->id))->assertStatus(200)->json();
            $this->assertEquals('Unauthorized.', $json['errors'][0]['message']);
        };

        // create a vacation for the guild mate, so that otherUser has some unique guild restrictions
        $this->authenticate($otherUserGuildMate);
        $this->createVacationTask(new Carbon('2025-08-11'), new Carbon('2025-08-19'), null, null);

        // fetch otherUser's constraints
        $otherUser = $this->authenticate($otherUser);
        $otherUserOwnConstraints = $getConstraints(null);

        $user = $this->authenticate($user);
        $checkDisallowed($user, $otherUser, null);
        $checkDisallowed($user, $otherUser, UserSpecialRoleEnum::DIRECTOR);
        $checkDisallowed($user, $otherUser, UserSpecialRoleEnum::HEAD);
        $checkDisallowed($user, $otherUser, UserSpecialRoleEnum::C_LEVEL);

        $this->vacationTestService->assignRole($user, UserSpecialRoleEnum::HR);
        // create some vacations for HR, so that HR's data is different from otherUser's data
        $this->createVacationTask(new Carbon('2025-09-01'), new Carbon('2025-09-16'), null, null);
        $this->createVacationTask(new Carbon('2026-04-13'), new Carbon('2026-04-18'), null, 'Короткая поездка');

        $hrOwnConstraints = $getConstraints(null);
        $hrOtherUserConstraints = $getConstraints($otherUser);

        $checkResponse = function (array $data, int $daysLeftThisYear, int $daysLeftNextYear, int $userId): void {
            $this->assertEquals($daysLeftThisYear, $data['days_left_this_year']);
            $this->assertEquals($daysLeftNextYear, $data['days_left_next_year']);
            $this->assertEquals($userId, $data['user']['id']);
        };
        $checkResponse($otherUserOwnConstraints, 28, 28, $otherUser->id);
        $checkResponse($hrOwnConstraints, 12, 22, $user->id);
        $checkResponse($hrOtherUserConstraints, 28, 28, $otherUser->id);
        $this->assertEquals($otherUserOwnConstraints['ranges'], $hrOtherUserConstraints['ranges']);
        $this->assertNotEquals($hrOwnConstraints['ranges'], $hrOtherUserConstraints['ranges']);
    }

    public function testRemainingVacationDaysInMonths(): void
    {
        $users = [];
        for ($i = 20; $i-- > 0;) {
            $users[] = User::factory()->create([
                'is_eligible_for_vacation' => true,
                'is_production_worker' => true,
            ]);
        }
        $vacationsProject = $this->vacationTestService->createVacationsProject();

        Carbon::setTestNow(Carbon::createFromDate(2025, 6, 18));

        $getNextYearMonthToDays = function (bool $nextYearIsNull): ?array {
            $response = $this->postJson('/graphql', $this->makeQueryParameters(null))->assertStatus(200);
            $constraints = $response->json()['data']['vacationTaskConstraints'];
            $this->assertNull($constraints['vacation_days_remaining_in_months_this_year']);
            $daysNextYear = $constraints['vacation_days_remaining_in_months_next_year'];
            if ($nextYearIsNull) {
                $this->assertNull($daysNextYear);
                return null;
            }
            $this->assertNotNull($daysNextYear);
            $this->assertCount(12, $daysNextYear);
            return array_column($daysNextYear, 'remaining_days', 'month');
        };

        $user = $this->authenticate($users[0]);
        $initialMonthToDays = $getNextYearMonthToDays(false);

        $this->createVacationRestriction(2026, new Carbon('2026-12-01'), new Carbon('2026-12-31'), VacationRestrictionType::BAN);
        $this->createVacationRestriction(2026, new Carbon('2026-05-01'), new Carbon('2026-05-09'), VacationRestrictionType::BAN);
        $restrictedMonthToDays = $getNextYearMonthToDays(false);
        for ($month = 1; $month <= 12; ++$month) {
            if ($month === 5 || $month === 12) {
                $this->assertLessThan($initialMonthToDays[$month], $restrictedMonthToDays[$month]);
            } else {
                $this->assertGreaterThan($initialMonthToDays[$month], $restrictedMonthToDays[$month]);
            }
        }

        $wave = $this->createVacationWave(2026, Carbon::yesterday(), Carbon::tomorrow());
        $this->addUserToVacationWave($user, $wave);
        // 25 days = 18 days in July, 7 days in August
        $this->createVacation($vacationsProject, $user, new Carbon('2026-07-14'), new Carbon('2026-08-07'));
        // 4 days in November
        $this->createVacation($vacationsProject, $user, new Carbon('2026-11-01'), new Carbon('2026-11-04'));

        $this->vacationTestService->assignRole($user, UserSpecialRoleEnum::HR);
        // 3 days in March
        $this->createVacation($vacationsProject, $users[1], new Carbon('2026-03-06'), new Carbon('2026-03-08'));
        // 9 more days in March
        $this->createVacation($vacationsProject, $users[2], new Carbon('2026-03-12'), new Carbon('2026-03-20'));
        $this->vacationTestService->assignRole($user, null);

        $monthToVacationDays = [
            3 => 12,
            7 => 18,
            8 => 7,
            11 => 4,
        ];
        $vacationedMonthToDays = $getNextYearMonthToDays(false);
        for ($month = 1; $month <= 12; ++$month) {
            $vacationDays = $monthToVacationDays[$month] ?? 0;
            $this->assertEquals($restrictedMonthToDays[$month] - $vacationDays, $vacationedMonthToDays[$month], "For month {$month}");
        }

        $user->is_production_worker = false;
        $user->save();
        $getNextYearMonthToDays(true);

        $user->is_production_worker = true;
        $user->is_eligible_for_vacation = false;
        $user->save();
        $getNextYearMonthToDays(true);
    }

    public function testUserNotEligibleForVacation(): void
    {
        $user = $this->authenticate();

        Carbon::setTestNow(Carbon::createFromDate(2025, 6, 18));
        $this->assertRanges([
            ['2025-01-01', '2025-06-17', 'BANNED_OTHER_REASONS_GREY'],
            ['2025-06-18', '2025-12-31', 'ALLOWED'],
            ['2026-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);

        $user->is_eligible_for_vacation = false;
        $user->save();

        $this->assertRanges([
            ['2025-01-01', '2026-12-31', 'BANNED_OTHER_REASONS_GREY'],
        ]);
    }

    public function testSupportManagersVacationDaysCountAsHalf(): void
    {
        // Create Support Managers guild and regular guild
        $supportManagersGuild = Guild::factory()->create(['name' => 'Support Managers']);
        $regularGuild = Guild::factory()->create(['name' => 'Regular Guild']);

        // Create users
        $users = [];
        for ($i = 20; $i-- > 0;) {
            $users[] = User::factory()->create([
                'is_eligible_for_vacation' => true,
                'is_production_worker' => true,
            ]);
        }

        // Assign guilds to some users
        $supportManagerUser = $users[1];
        $supportManagerUser->guild_id = $supportManagersGuild->id;
        $supportManagerUser->save();

        $regularGuildUser = $users[2];
        $regularGuildUser->guild_id = $regularGuild->id;
        $regularGuildUser->save();

        $vacationsProject = $this->vacationTestService->createVacationsProject();

        Carbon::setTestNow(Carbon::createFromDate(2025, 6, 18));

        $getNextYearMonthToDays = function (): array {
            $response = $this->postJson('/graphql', $this->makeQueryParameters(null))->assertStatus(200);
            $json = $response->json();
            $this->assertArrayNotHasKey('errors', $json, 'GraphQL returned errors: ' . json_encode($json['errors'] ?? []));
            $constraints = $json['data']['vacationTaskConstraints'];
            $this->assertNotNull($constraints, 'vacationTaskConstraints is null');
            $daysNextYear = $constraints['vacation_days_remaining_in_months_next_year'];
            $this->assertNotNull($daysNextYear);
            $this->assertCount(12, $daysNextYear);
            return array_column($daysNextYear, 'remaining_days', 'month');
        };

        $user = $this->authenticate($users[0]);
        $user->is_eligible_for_vacation = true;
        $user->is_production_worker = true;
        $user->save();

        $wave = $this->createVacationWave(2026, Carbon::yesterday(), Carbon::tomorrow());
        $this->addUserToVacationWave($user, $wave);
        $this->addUserToVacationWave($supportManagerUser, $wave);
        $this->addUserToVacationWave($regularGuildUser, $wave);

        // Get initial remaining days
        $initialMonthToDays = $getNextYearMonthToDays();

        // Create vacation for Support Manager (10 days in March)
        $this->vacationTestService->assignRole($user, UserSpecialRoleEnum::HR);
        $this->createVacation($vacationsProject, $supportManagerUser, new Carbon('2026-03-01'), new Carbon('2026-03-10'));

        // Create vacation for regular user (10 days in April)
        $this->createVacation($vacationsProject, $regularGuildUser, new Carbon('2026-04-01'), new Carbon('2026-04-10'));
        $this->vacationTestService->assignRole($user, null);

        $afterVacationsMonthToDays = $getNextYearMonthToDays();

        // Support Manager's 10 days should count as 5 days (half)
        $this->assertEquals(
            $initialMonthToDays[3] - 5,
            $afterVacationsMonthToDays[3],
            'Support Manager vacation days should count as half'
        );

        // Regular user's 10 days should count as 10 days (full)
        $this->assertEquals(
            $initialMonthToDays[4] - 10,
            $afterVacationsMonthToDays[4],
            'Regular user vacation days should count as full'
        );

        // Other months should remain unchanged
        for ($month = 1; $month <= 12; ++$month) {
            if ($month !== 3 && $month !== 4) {
                $this->assertEquals(
                    $initialMonthToDays[$month],
                    $afterVacationsMonthToDays[$month],
                    "Month {$month} should remain unchanged"
                );
            }
        }
    }

    public function testSupportManagersVacationDaysCountAsHalfWithMixedVacations(): void
    {
        // Create Support Managers guild
        $supportManagersGuild = Guild::factory()->create(['name' => 'Support Managers']);

        // Create users
        $users = [];
        for ($i = 20; $i-- > 0;) {
            $users[] = User::factory()->create([
                'is_eligible_for_vacation' => true,
                'is_production_worker' => true,
            ]);
        }

        // Assign Support Managers guild to a user
        $supportManagerUser = $users[1];
        $supportManagerUser->guild_id = $supportManagersGuild->id;
        $supportManagerUser->save();

        $regularUser = $users[2];

        $vacationsProject = $this->vacationTestService->createVacationsProject();

        Carbon::setTestNow(Carbon::createFromDate(2025, 6, 18));

        $getNextYearMonthToDays = function (): array {
            $response = $this->postJson('/graphql', $this->makeQueryParameters(null))->assertStatus(200);
            $constraints = $response->json()['data']['vacationTaskConstraints'];
            $daysNextYear = $constraints['vacation_days_remaining_in_months_next_year'];
            $this->assertNotNull($daysNextYear);
            return array_column($daysNextYear, 'remaining_days', 'month');
        };

        $user = $this->authenticate($users[0]);
        $wave = $this->createVacationWave(2026, Carbon::yesterday(), Carbon::tomorrow());
        $this->addUserToVacationWave($user, $wave);
        $this->addUserToVacationWave($supportManagerUser, $wave);
        $this->addUserToVacationWave($regularUser, $wave);

        // Get initial remaining days
        $initialMonthToDays = $getNextYearMonthToDays();

        // Create vacations for both users in the same month (May)
        $this->vacationTestService->assignRole($user, UserSpecialRoleEnum::HR);
        // Support Manager: 10 days (counts as 5)
        $this->createVacation($vacationsProject, $supportManagerUser, new Carbon('2026-05-01'), new Carbon('2026-05-10'));
        // Regular user: 6 days (counts as 6)
        $this->createVacation($vacationsProject, $regularUser, new Carbon('2026-05-15'), new Carbon('2026-05-20'));
        $this->vacationTestService->assignRole($user, null);

        $afterVacationsMonthToDays = $getNextYearMonthToDays();

        // Total for May should be 5 (from Support Manager) + 6 (from regular user) = 11 days
        $this->assertEquals(
            $initialMonthToDays[5] - 11,
            $afterVacationsMonthToDays[5],
            'Combined vacation days should be 5 (half of 10) + 6 = 11'
        );
    }

    private function createVacationTask(Carbon $startDate, Carbon $dueDate, ?int $forUserId, ?string $description): array
    {
        $parameters = $this->taskTestService->makeCreateVacationTaskParameters(
            $description,
            $startDate,
            $dueDate,
            'OPEN',
            $forUserId,
        );
        $response = $this->postJson('/graphql', $parameters);
        $json = $response->assertStatus(200)->json();
        $data = $json['data']['createVacationTaskMutation'] ?? null;
        $this->assertNotNull($data);

        return $data;
    }

    private function dropRestrictions(): void
    {
        $this->vacationTestService->dropRestrictions();
    }

    private function assertRanges(array $expectedRanges): void
    {
        $response = $this->postJson('/graphql', $this->makeQueryParameters(null))->assertStatus(200);
        $actualRanges = [];
        foreach ($response->json()['data']['vacationTaskConstraints']['ranges'] as $range) {
            $actualRanges[] = [$range['start_date'], $range['end_date'], $range['type']];
        }
        $this->assertEquals($expectedRanges, $actualRanges);
    }

    private function createVacationRestriction(
        int $year,
        Carbon $startDate,
        Carbon $endDate,
        VacationRestrictionType $type,
    ): VacationRestriction {
        return $this->vacationTestService->createVacationRestriction($year, $startDate, $endDate, $type);
    }

    private function createVacationWave(int $year, Carbon $startDate, Carbon $endDate): VacationWave
    {
        return $this->vacationTestService->createVacationWave($year, $startDate, $endDate);
    }

    private function deactivateVacationWave(VacationWave $wave): void
    {
        $this->vacationTestService->deactivateVacationWave($wave);
    }

    private function addUserToVacationWave(User $user, VacationWave $wave): void
    {
        $this->vacationTestService->addUserToVacationWave($user, $wave);
    }

    private function createVacation(Project $project, User $forUser, Carbon $startDate, Carbon $dueDate): Task
    {
        $task = new Task();
        $task->project_id = $project->id;
        $task->name = "{$forUser->email} - Vacation";
        $task->status = TaskStatus::Open;
        $task->author_id = $forUser->id;
        $task->start_date = $startDate;
        $task->due_date = $dueDate;
        $task->type = TaskType::VACATION;
        $task->access_to_comments_was_denied = false;
        $task->is_bug_on_prod = false;
        $task->save();
        $task->assignees()->attach($forUser->id);
        return $task;
    }

    private function makeQueryParameters(?int $forUserId): array
    {
        return $this->vacationTestService->makeQueryParameters($forUserId);
    }

    private function updateVacationTask(Task $task, ?string $status): array
    {
        $parameters = $this->taskTestService->makeUpdateVacationTaskParameters($task->id, null, null, null, $status);
        $response = $this->postJson('/graphql', $parameters);
        $json = $response->assertStatus(200)->json();
        $data = $json['data']['updateVacationTaskMutation'] ?? null;
        $this->assertNotNull($data);

        return $data;
    }
}
