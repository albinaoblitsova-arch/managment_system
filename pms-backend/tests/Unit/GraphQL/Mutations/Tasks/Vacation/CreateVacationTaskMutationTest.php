<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks\Vacation;

use App\Enums\UserSpecialRoleEnum;
use App\Enums\VacationRestrictionType;
use App\Models\Guild;
use App\Models\Project;
use App\Models\Settings;
use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;
use Tests\Unit\GraphQL\Mutations\Services\VacationTaskTestService;

class CreateVacationTaskMutationTest extends TestCase
{
    private TaskTestService $taskTestService;
    private VacationTaskTestService $vacationTaskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
        $this->vacationTaskTestService = app(VacationTaskTestService::class);
    }

    public function testCreateVacationTask(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $vacationsProject = $this->vacationTaskTestService->createVacationsProject();

        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-08-10'), new Carbon('2025-08-17'), $user, $user);
        $this->vacationTaskTestService->createVacationRestriction(2025, new Carbon('2025-11-01'), new Carbon('2025-11-20'), VacationRestrictionType::WARNING);
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-11-07'), new Carbon('2025-11-14'), $user, $user);
    }

    public function testCreateVacationTaskDisallowedStatuses(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $this->vacationTaskTestService->createVacationsProject();

        $startDate = new Carbon('2025-11-07');
        $endDate = new Carbon('2025-11-14');
        $this->checkCreateVacationTaskError('validation', $startDate, $endDate, $user, $user, 'APPROVED');
        $this->checkCreateVacationTaskError('validation', $startDate, $endDate, $user, $user, 'EXECUTED');

        $checkAndDelete = function (string $status, array $disallowedStatuses) use ($startDate, $endDate, $user): void {
            $data = $this->createVacationTask($startDate, $endDate, $user->id, null, $status);
            $this->assertEquals($status, $data['status']);
            $this->assertEqualsCanonicalizing($disallowedStatuses, $data['disallowed_statuses']);
            $this->assertEqualsCanonicalizing(
                ['CAN_CHANGE_STATUS', 'CAN_CHANGE_START_DATE', 'CAN_CHANGE_DUE_DATE'],
                $data['special_action_permissions'],
            );
            Task::query()->where('id', $data['id'])->delete();
        };

        $checkAndDelete('CLOSED', ['APPROVED', 'EXECUTED']);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HR);
        $checkAndDelete('APPROVED', []);
        $checkAndDelete('EXECUTED', []);
    }

    public function testCreateVacationTaskUserNotEligibleForVacation(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $vacationsProject = $this->vacationTaskTestService->createVacationsProject();

        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-08-10'), new Carbon('2025-08-17'), $user, $user);

        $user->is_eligible_for_vacation = false;
        $user->save();

        $greyZoned = 'Cannot create vacation due to some other reasons.';
        $this->checkCreateVacationTaskError($greyZoned, new Carbon('2025-08-18'), new Carbon('2025-08-19'), $user, $user);
    }

    public function testCreateVacationTaskDaysExceeded(): void
    {
        for ($i = 0; $i < 20; ++$i) { // create more users to have bigger per-month limits
            User::factory()->create(['is_production_worker' => true]);
        }
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $vacationsProject = $this->vacationTaskTestService->createVacationsProject();

        $vacationDaysExceeded = 'Cannot create vacation: allotted vacation days exceeded.';

        $this->checkCreateVacationTaskError($vacationDaysExceeded, new Carbon('2025-08-01'), new Carbon('2025-08-31'), $user, $user);

        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-08-01'), new Carbon('2025-08-14'), $user, $user);
        $this->checkCreateVacationTaskError($vacationDaysExceeded, new Carbon('2025-08-15'), new Carbon('2025-08-31'), $user, $user);
        $task = $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-08-15'), new Carbon('2025-08-28'), $user, $user);
        $this->checkCreateVacationTaskError($vacationDaysExceeded, new Carbon('2025-08-28'), new Carbon('2025-08-28'), $user, $user);
        $task->delete();
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-08-28'), new Carbon('2025-08-28'), $user, $user);

        $wave = $this->vacationTaskTestService->createVacationWave(2026, Carbon::today()->subDay(), Carbon::tomorrow());
        $this->vacationTaskTestService->addUserToVacationWave($user, $wave);
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2026-02-01'), new Carbon('2026-02-21'), $user, $user);
        $this->checkCreateVacationTaskError($vacationDaysExceeded, new Carbon('2026-06-15'), new Carbon('2026-06-29'), $user, $user);

        $this->checkCreateVacationTaskError($vacationDaysExceeded, new Carbon('2025-12-18'), new Carbon('2026-01-02'), $user, $user);
        $this->checkCreateVacationTaskError($vacationDaysExceeded, new Carbon('2025-12-22'), new Carbon('2026-01-08'), $user, $user);
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-12-19'), new Carbon('2026-01-07'), $user, $user);
    }

    public function testCreateVacationTaskDaysInMonthExceededSupportManagersCountAsHalf(): void
    {
        $supportManagersGuild = Guild::factory()->create(['name' => 'Support Managers']);

        $users = [];
        for ($i = 20; $i-- > 0;) {
            $users[] = User::factory()->create([
                'guild_id' => null,
                'is_eligible_for_vacation' => true,
                'is_production_worker' => true,
            ]);
        }
        Carbon::setTestNow(new Carbon('2026-01-01'));
        $vacationsProject = $this->vacationTaskTestService->createVacationsProject();

        $getMonthToDays = function (?int $forUserId): array {
            $response = $this->postJson('/graphql', $this->vacationTaskTestService->makeQueryParameters($forUserId))->assertStatus(200);
            $constraints = $response->json()['data']['vacationTaskConstraints'];
            $daysThisYear = $constraints['vacation_days_remaining_in_months_this_year'];
            $this->assertNotNull($daysThisYear);
            return array_column($daysThisYear, 'remaining_days', 'month');
        };

        // Fill up the month quota almost completely
        $hrUser = $this->authenticate($users[0]);
        $this->vacationTaskTestService->assignRole($hrUser, UserSpecialRoleEnum::HR);
        $initialMonthToDays = $getMonthToDays(null);
        $marchDays = $initialMonthToDays[3];

        // Use up most of the March quota (leave only 6 days)
        $daysToUse = $marchDays - 6;
        $userIndex = 1;
        while ($daysToUse > 0) {
            $daysForThisVacation = min(10, $daysToUse);
            $startDate = Carbon::createFromDate(2026, 3, $userIndex);
            $endDate = Carbon::createFromDate(2026, 3, $userIndex + $daysForThisVacation - 1);
            $this->createVacationTask($startDate, $endDate, $users[$userIndex]->id, null);
            $daysToUse -= $daysForThisVacation;
            ++$userIndex;
        }
        $this->vacationTaskTestService->assignRole($hrUser, null);

        // Verify remaining days
        $regularUser = $this->authenticate($users[$userIndex]);
        $afterFillingMonthToDays = $getMonthToDays(null);
        $this->assertEquals(6, $afterFillingMonthToDays[3], 'Should have 6 days remaining in March');

        // Regular user cannot create 10-day vacation (10 > 6)
        $error = 'Cannot create vacation: max vacation days in March exceeded.';
        $this->checkCreateVacationTaskError($error, new Carbon('2026-03-20'), new Carbon('2026-03-29'), $regularUser, $regularUser);

        // Support Manager can create 10-day vacation (10 * 0.5 = 5 <= 6)
        $supportManager = $users[$userIndex + 1];
        $supportManager->guild_id = $supportManagersGuild->id;
        $supportManager->save();
        $this->authenticate($supportManager);

        $task = $this->checkCreateVacationTask($vacationsProject, new Carbon('2026-03-20'), new Carbon('2026-03-29'), $supportManager, $supportManager);
        $task->delete();

        // But Support Manager cannot create 14-day vacation (14 * 0.5 = 7 > 6)
        $this->checkCreateVacationTaskError($error, new Carbon('2026-03-18'), new Carbon('2026-03-31'), $supportManager, $supportManager);
    }

    public function testCreateVacationTaskDaysInMonthExceeded(): void
    {
        $users = [];
        for ($i = 20; $i-- > 0;) {
            $users[] = User::factory()->create([
                'guild_id' => null,
                'is_eligible_for_vacation' => true,
                'is_production_worker' => true,
            ]);
        }
        Carbon::setTestNow(new Carbon('2026-01-01'));
        $this->vacationTaskTestService->createVacationsProject();

        $getMonthToDays = function (?int $forUserId): array {
            $response = $this->postJson('/graphql', $this->vacationTaskTestService->makeQueryParameters($forUserId))->assertStatus(200);
            $constraints = $response->json()['data']['vacationTaskConstraints'];
            $daysThisYear = $constraints['vacation_days_remaining_in_months_this_year'];
            $this->assertNotNull($daysThisYear);
            $this->assertCount(12, $daysThisYear);
            return array_column($daysThisYear, 'remaining_days', 'month');
        };

        $hrUser = $this->authenticate($users[0]);
        $lastUser = array_pop($users);
        $initialMonthToDays = $getMonthToDays(null);

        $checkMonthLimit = function (int $monthDays, int $monthNumber, string $monthName) use ($users): User {
            $userIndex = 1;
            $daysUsed = 0;
            while ($daysUsed + 10 <= $monthDays) {
                $startDate = Carbon::createFromDate(2026, $monthNumber, $userIndex);
                $endDate = Carbon::createFromDate(2026, $monthNumber, $userIndex + 9);
                $this->authenticate($users[$userIndex++]);
                $this->createVacationTask($startDate, $endDate, null, null);
                $daysUsed += 10;
            }

            $startDate = Carbon::createFromDate(2026, $monthNumber, $userIndex);
            $endDate = Carbon::createFromDate(2026, $monthNumber, $userIndex + 9);
            $user = $this->authenticate($users[$userIndex]);
            $error = "Cannot create vacation: max vacation days in {$monthName} exceeded.";
            $this->checkCreateVacationTaskError($error, $startDate, $endDate, $user, $user);

            return $user;
        };
        $checkMonthLimit($initialMonthToDays[2], 2, 'February');
        $user = $checkMonthLimit($initialMonthToDays[5], 5, 'May');

        // non-production worker isn't affected
        $user->is_production_worker = false;
        $user->save();
        $this->createVacationTask(new Carbon('2026-05-05'), new Carbon('2026-05-14'), null, null);

        // make user production worker again to check HR isn't stopped by constraints
        $user->is_production_worker = true;
        $user->save();

        // HR is not stopped by constraints
        $hrUser = $this->authenticate($hrUser);
        $this->vacationTaskTestService->assignRole($hrUser, UserSpecialRoleEnum::HR);
        $this->assertTrue($getMonthToDays($lastUser->id)[5] < 0);
        $this->createVacationTask(new Carbon('2026-05-05'), new Carbon('2026-05-14'), null, null);
    }

    public function testCreateVacationTaskDaysExceededSpecialPermissions(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $vacationsProject = $this->vacationTaskTestService->createVacationsProject();

        $vacationDaysExceeded = 'Cannot create vacation: allotted vacation days exceeded.';

        $this->checkCreateVacationTaskError($vacationDaysExceeded, new Carbon('2025-06-01'), new Carbon('2025-08-31'), $user, $user);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HEAD);
        $this->checkCreateVacationTaskError($vacationDaysExceeded, new Carbon('2025-06-01'), new Carbon('2025-08-31'), $user, $user);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::C_LEVEL);
        $this->checkCreateVacationTaskError($vacationDaysExceeded, new Carbon('2025-06-01'), new Carbon('2025-08-31'), $user, $user);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HR);
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-06-01'), new Carbon('2025-08-31'), $user, $user);
    }

    public function testCreateVacationTaskGuildConflictsError(): void
    {
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $vacationsProject = $this->vacationTaskTestService->createVacationsProject();

        $largeGuild = Guild::factory()->create();
        $userFactory = User::factory();
        $largeGuildUsers = new Collection();
        for ($i = 9; $i-- > 0;) {
            $largeGuildUsers->add($userFactory->create(['full_time_equivalent' => 1.0, 'guild_id' => null]));
        }
        User::query()->whereIn('id', $largeGuildUsers->pluck('id'))->update(['guild_id' => $largeGuild->id]);
        // for 9 full-time users, max FTE out is 1.8, rounded to 2

        $redZoned = 'Cannot create vacation due to guild or department conflict.';

        $firstUser = $this->authenticate($largeGuildUsers[0]);
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-04-02'), new Carbon('2025-04-19'), $firstUser, $firstUser);
        $thirdUser = $this->authenticate($largeGuildUsers[2]);
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-04-02'), new Carbon('2025-04-19'), $thirdUser, $thirdUser);

        $secondUser = $this->authenticate($largeGuildUsers[1]);
        $this->assertNotEquals($firstUser->id, $secondUser->id);
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-04-26'), new Carbon('2025-04-30'), $secondUser, $secondUser);
        $this->checkCreateVacationTaskError($redZoned, new Carbon('2025-04-19'), new Carbon('2025-04-20'), $secondUser, $secondUser);
        $this->checkCreateVacationTaskError($redZoned, new Carbon('2025-03-30'), new Carbon('2025-04-02'), $secondUser, $secondUser);
        $this->checkCreateVacationTaskError($redZoned, new Carbon('2025-04-02'), new Carbon('2025-04-02'), $secondUser, $secondUser);
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-04-01'), new Carbon('2025-04-01'), $secondUser, $secondUser);

        $checkAllowedWithRole = function (UserSpecialRoleEnum $role) use ($secondUser, $vacationsProject): void {
            $this->vacationTaskTestService->assignRole($secondUser, $role);
            $task = $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-04-02'), new Carbon('2025-04-19'), $secondUser, $secondUser);
            $task->delete();
        };
        $checkAllowedWithRole(UserSpecialRoleEnum::HEAD);
        $checkAllowedWithRole(UserSpecialRoleEnum::C_LEVEL);
        $checkAllowedWithRole(UserSpecialRoleEnum::HR);
    }

    public function testCreateVacationTaskOtherReasonsError(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $vacationsProject = $this->vacationTaskTestService->createVacationsProject();

        $greyZoned = 'Cannot create vacation due to some other reasons.';
        $this->checkCreateVacationTaskError($greyZoned, new Carbon('2026-01-10'), new Carbon('2026-01-20'), $user, $user);

        $task = $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-12-10'), new Carbon('2025-12-20'), $user, $user);
        $task->delete();

        $this->vacationTaskTestService->createVacationRestriction(2025, new Carbon('2025-12-01'), new Carbon('2025-12-31'), VacationRestrictionType::BAN);
        $this->checkCreateVacationTaskError($greyZoned, new Carbon('2025-12-10'), new Carbon('2025-12-20'), $user, $user);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HEAD);
        $this->checkCreateVacationTaskError($greyZoned, new Carbon('2025-12-10'), new Carbon('2025-12-20'), $user, $user);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::C_LEVEL);
        $this->checkCreateVacationTaskError($greyZoned, new Carbon('2025-12-10'), new Carbon('2025-12-20'), $user, $user);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HR);
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-12-10'), new Carbon('2025-12-20'), $user, $user);
    }

    public function testCreateVacationTaskForOtherUser(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $vacationsProject = $this->vacationTaskTestService->createVacationsProject();

        $forUser = User::factory()->create();

        $this->checkCreateVacationTaskError('Unauthorized.', new Carbon('2025-06-01'), new Carbon('2025-06-02'), $user, $forUser);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HEAD);
        $this->checkCreateVacationTaskError('Unauthorized.', new Carbon('2025-06-01'), new Carbon('2025-06-02'), $user, $forUser);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::C_LEVEL);
        $this->checkCreateVacationTaskError('Unauthorized.', new Carbon('2025-06-01'), new Carbon('2025-06-02'), $user, $forUser);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HR);
        $this->checkCreateVacationTask($vacationsProject, new Carbon('2025-06-01'), new Carbon('2025-06-02'), $user, $forUser);
    }

    private function checkCreateVacationTaskError(
        string $error,
        Carbon $startDate,
        Carbon $dueDate,
        User $currentUser,
        User $forUser,
        string $status = 'OPEN',
    ): void {
        $forUserId = ($currentUser->id === $forUser->id) ? null : $forUser->id;
        $parameters = $this->taskTestService->makeCreateVacationTaskParameters(
            'Хочу дворец, гуара, и немножко ещё лунного сахара',
            $startDate,
            $dueDate,
            $status,
            $forUserId,
        );

        $response = $this->postJson('/graphql', $parameters);
        $json = $response->assertStatus(200)->json();
        $this->assertEquals($error, $json['errors'][0]['message']);
    }

    private function checkCreateVacationTask(
        Project $vacationsProject,
        Carbon $startDate,
        Carbon $dueDate,
        User $currentUser,
        User $forUser,
        string $status = 'OPEN',
    ): Task {
        $settings = Settings::query()->firstOrFail();
        $description = 'Хочу на море';

        $makeExpectedSubtaskData = function (int $authorId, string $name, int $assigneeId, Carbon $dueDate): array {
            return [
                'author_id' => (string)$authorId,
                'name' => $name,
                'status' => 'OPEN',
                'assignees' => [['id' => (string)$assigneeId]],
                'due_date' => $dueDate->format('Y-m-d'),
            ];
        };

        $forUserId = ($currentUser->id === $forUser->id) ? null : $forUser->id;
        $data = $this->createVacationTask($startDate, $dueDate, $forUserId, $description);

        $nickname = $forUser->getNickname();
        $this->assertEquals("{$nickname} - Vacation", $data['name']);
        $this->assertEquals($description, $data['description']);
        $this->assertEquals($status, $data['status']);
        $this->assertEquals($currentUser->id, $data['author_id']);
        $this->assertEquals($startDate->format('Y-m-d'), $data['start_date']);
        $this->assertEquals($dueDate->format('Y-m-d'), $data['due_date']);
        $this->assertEquals($forUser->id, $data['assignees'][0]['id']);
        $this->assertEquals($vacationsProject->id, $data['project']['id']);

        $this->assertCount(2, $data['children']);
        $this->assertEqualsCanonicalizing([
            $makeExpectedSubtaskData($currentUser->id, "{$nickname} - Vacation: Согласовать", $settings->responsible_vacations_user_id, Carbon::today()),
            $makeExpectedSubtaskData($currentUser->id, "{$nickname} - Vacation: Передать дела", $forUser->id, $startDate->copy()->subDays(3)),
        ], $data['children']);

        return Task::query()->find($data['id']);
    }

    private function createVacationTask(Carbon $startDate, Carbon $dueDate, ?int $forUserId, ?string $description, string $status = 'OPEN'): array
    {
        $parameters = $this->taskTestService->makeCreateVacationTaskParameters(
            $description,
            $startDate,
            $dueDate,
            $status,
            $forUserId,
        );
        $response = $this->postJson('/graphql', $parameters);
        $json = $response->assertStatus(200)->json();
        $data = $json['data']['createVacationTaskMutation'] ?? null;
        $this->assertNotNull($data);

        return $data;
    }
}
