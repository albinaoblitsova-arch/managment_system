<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Tasks\Vacation;

use App\Enums\UserSpecialRoleEnum;
use App\Enums\VacationRestrictionType;
use App\Models\Guild;
use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;
use Tests\Unit\GraphQL\Mutations\Services\VacationTaskTestService;

class UpdateVacationTaskMutationTest extends TestCase
{
    private TaskTestService $taskTestService;
    private VacationTaskTestService $vacationTaskTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
        $this->vacationTaskTestService = app(VacationTaskTestService::class);
    }

    public function testUpdateVacationTask(): void
    {
        $user = User::factory()->create();
        $anotherUser = User::factory()->create();

        $this->authenticate($user);
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $this->vacationTaskTestService->createVacationsProject();

        $task = $this->createVacationTask(new Carbon('2025-08-10'), new Carbon('2025-08-17'), null, null);
        $this->checkUpdateVacationTask($task, null, null, 'В поисках смысла', null);
        $this->checkUpdateVacationTask($task, null, null, null, 'CLOSED');
        $this->checkUpdateVacationTask($task, new Carbon('2025-08-12'), null, null, 'OPEN');
        $this->checkUpdateVacationTask($task, null, new Carbon('2025-08-19'), null, 'OPEN');

        $anotherUser = $this->authenticate($anotherUser);
        $this->checkUpdateVacationTaskError('Unauthorized.', $task, null, null, 'Прав нет', null);
        $this->vacationTaskTestService->assignRole($anotherUser, UserSpecialRoleEnum::HR);
        $this->checkUpdateVacationTask($task, null, null, 'Теперь есть', null);
    }

    public function testUpdateVacationTaskDisallowedStatusesAndSpecialActionPermissions(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $this->vacationTaskTestService->createVacationsProject();
        $allPermissions = ['CAN_CHANGE_STATUS', 'CAN_CHANGE_START_DATE', 'CAN_CHANGE_DUE_DATE'];

        $task = $this->createVacationTask(new Carbon('2025-08-10'), new Carbon('2025-08-17'), null, null);

        $checkAllowedStatusPermissions = function (string $status, string $startDate, string $endDate) use ($task, $allPermissions): void {
            $data = $this->updateVacationTask($task, null, null, null, $status);
            $this->assertEqualsCanonicalizing(['APPROVED', 'EXECUTED'], $data['disallowed_statuses']);
            $this->assertEqualsCanonicalizing($allPermissions, $data['special_action_permissions']);
            $this->checkUpdateVacationTask($task, new Carbon($startDate), new Carbon($endDate), null, $status);
        };
        $this->checkUpdateVacationTaskError('validation', $task, null, null, null, 'APPROVED');
        $this->checkUpdateVacationTaskError('validation', $task, null, null, null, 'EXECUTED');
        $checkAllowedStatusPermissions('CLOSED', '2025-08-13', '2025-08-15');
        $checkAllowedStatusPermissions('OPEN', '2025-08-11', '2025-08-19');

        $checkRestrictedStatusPermissions = function (string $status, string $startDate, string $endDate) use ($user, $task, $allPermissions): void {
            $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HR);
            $data = $this->updateVacationTask($task, null, null, null, $status);
            $this->assertEqualsCanonicalizing([], $data['disallowed_statuses']);
            $this->assertEqualsCanonicalizing($allPermissions, $data['special_action_permissions']);
            $this->checkUpdateVacationTask($task, new Carbon($startDate), new Carbon($endDate), null, $status);

            $this->vacationTaskTestService->assignRole($user, null);
            $data = $this->updateVacationTask($task, null, null, 'UPD', null);
            $this->assertEqualsCanonicalizing([], $data['special_action_permissions']);
            $this->checkUpdateVacationTaskError('Unauthorized.', $task, null, null, null, 'OPEN');
            $this->checkUpdateVacationTaskError('Unauthorized.', $task, new Carbon($startDate), new Carbon($endDate), null, null);
            $task->refresh();
        };
        $checkRestrictedStatusPermissions('APPROVED', '2025-08-13', '2025-08-15');
        $checkRestrictedStatusPermissions('EXECUTED', '2025-08-11', '2025-08-19');
    }

    public function testUpdateVacationTaskGreyZones(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $this->vacationTaskTestService->createVacationsProject();

        $task = $this->createVacationTask(new Carbon('2025-08-10'), new Carbon('2025-08-17'), null, null);
        // редактирование не связанных с датами полей доступно, даже если было добавлено серое ограничение,
        // а вот если надо поправить даты, то придётся переносить туда, где ограничение не мешает
        $greyZoned = 'Cannot update vacation due to some other reasons.';
        $this->vacationTaskTestService->createVacationRestriction(2025, new Carbon('2025-08-01'), new Carbon('2025-08-20'), VacationRestrictionType::BAN);
        $this->checkUpdateVacationTask($task, null, null, null, 'CLOSED');
        $this->checkUpdateVacationTask($task, null, null, 'В поисках описания', 'OPEN');
        $this->checkUpdateVacationTaskError($greyZoned, $task, null, new Carbon('2025-08-17'), null, null);
        $this->checkUpdateVacationTaskError($greyZoned, $task, new Carbon('2025-08-10'), new Carbon('2025-08-17'), null, null);
        // но HR может всё
        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HR);
        $this->checkUpdateVacationTask($task, new Carbon('2025-08-10'), new Carbon('2025-08-17'), null, null);
        $this->vacationTaskTestService->assignRole($user, null);
        $this->checkUpdateVacationTaskError($greyZoned, $task, new Carbon('2025-08-11'), new Carbon('2025-08-17'), null, null);
    }

    public function testUpdateVacationTaskGuildConflictsError(): void
    {
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $this->vacationTaskTestService->createVacationsProject();

        $largeGuild = Guild::factory()->create();
        $userFactory = User::factory();
        $largeGuildUsers = new Collection();
        for ($i = 9; $i-- > 0;) {
            $largeGuildUsers->add($userFactory->create(['full_time_equivalent' => 1.0, 'guild_id' => $largeGuild->id]));
        }
        // for 9 full-time users, max FTE out is 1.8

        $redZoned = 'Cannot update vacation due to guild or department conflict.';

        $this->authenticate($largeGuildUsers[0]);
        $firstTask = $this->createVacationTask(new Carbon('2025-04-02'), new Carbon('2025-04-19'), null, null);

        $thirdUser = $this->authenticate($largeGuildUsers[2]);
        $this->createVacationTask(new Carbon('2025-04-02'), new Carbon('2025-04-15'), $thirdUser->id, null);

        $firstUser = $this->authenticate($largeGuildUsers[0]);
        // пользователь может обновить свой таск, хотя создавать новые таски той же гильдии в этом месте уже нельзя
        $this->checkUpdateVacationTask($firstTask, new Carbon('2025-04-02'), new Carbon('2025-04-15'), null, null);

        $secondUser = $largeGuildUsers[1];
        $this->vacationTaskTestService->assignRole($firstUser, UserSpecialRoleEnum::HR);
        $secondTask = $this->createVacationTask(new Carbon('2025-04-02'), new Carbon('2025-04-15'), $secondUser->id, null);

        $secondUser = $this->authenticate($secondUser);
        $this->assertNotEquals($firstUser->id, $secondUser->id);
        // юзер может обновить статус и описание своего таска, хотя таск и лежит в красной зоне
        $this->checkUpdateVacationTask($secondTask, null, null, 'Очень хочется :(', 'CLOSED');
        $this->checkUpdateVacationTask($secondTask, null, null, 'Очень хочется :(((', 'OPEN');
        // юзер не может обновить даты своего таска, если новые даты пересекаются с красной зоной
        $this->checkUpdateVacationTaskError($redZoned, $secondTask, new Carbon('2025-04-01'), new Carbon('2025-04-10'), null, null);

        $checkAllowedWithRole = function (?UserSpecialRoleEnum $role, string $startDate, string $endDate) use ($secondUser, $secondTask): void {
            $this->vacationTaskTestService->assignRole($secondUser, $role);
            $this->checkUpdateVacationTask($secondTask, new Carbon($startDate), new Carbon($endDate), null, null);
        };
        $checkAllowedWithRole(UserSpecialRoleEnum::HEAD, '2025-04-03', '2025-04-18');
        $checkAllowedWithRole(UserSpecialRoleEnum::C_LEVEL, '2025-04-09', '2025-04-10');
        $checkAllowedWithRole(UserSpecialRoleEnum::HR, '2025-04-01', '2025-04-28');
        $checkAllowedWithRole(null, '2025-05-01', '2025-05-09'); // без особой роли можно перенести отпуск в зону без конфликта
    }

    public function testUpdateVacationTaskDaysExceeded(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $this->vacationTaskTestService->createVacationsProject();
        $this->populateWorkerPool();

        $testYear = function (int $year): void {
            $taskOne = $this->createVacationTask(new Carbon("{$year}-08-10"), new Carbon("{$year}-08-17"), null, null);
            $taskTwo = $this->createVacationTask(new Carbon("{$year}-09-19"), new Carbon("{$year}-09-30"), null, null);

            $vacationDaysExceeded = 'Cannot update vacation: allotted vacation days exceeded.';
            $this->checkUpdateVacationTaskError($vacationDaysExceeded, $taskTwo, new Carbon("{$year}-09-19"), new Carbon("{$year}-10-10"), null, null);
            $this->checkUpdateVacationTask($taskTwo, new Carbon("{$year}-09-19"), new Carbon("{$year}-10-02"), null, null);
            $taskOne->delete();
            $this->checkUpdateVacationTask($taskTwo, new Carbon("{$year}-09-19"), new Carbon("{$year}-10-10"), null, null);
        };

        $testYear(2025);
        $wave = $this->vacationTaskTestService->createVacationWave(2026, Carbon::today()->subDay(), Carbon::tomorrow());
        $this->vacationTaskTestService->addUserToVacationWave($user, $wave);
        $testYear(2026);
    }

    public function testClosedVacationStillCountsInConstraints(): void
    {
        $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $this->vacationTaskTestService->createVacationsProject();
        $this->populateWorkerPool();

        // Create a 14-day vacation and close it (mark as taken)
        $closedTask = $this->createVacationTask(new Carbon('2025-06-01'), new Carbon('2025-06-14'), null, null);
        $this->checkUpdateVacationTask($closedTask, null, null, null, 'CLOSED');

        // Create another vacation task — 8 days, within the remaining 14 days
        $openTask = $this->createVacationTask(new Carbon('2025-08-10'), new Carbon('2025-08-17'), null, null);

        // Try to extend the open task to 16 days (total would be 14 + 16 = 30 > 28) — should fail
        $vacationDaysExceeded = 'Cannot update vacation: allotted vacation days exceeded.';
        $this->checkUpdateVacationTaskError($vacationDaysExceeded, $openTask, new Carbon('2025-08-10'), new Carbon('2025-08-25'), null, null);

        // Extending to 14 days (total 14 + 14 = 28) should succeed
        $this->checkUpdateVacationTask($openTask, new Carbon('2025-08-10'), new Carbon('2025-08-23'), null, null);
    }

    public function testUpdateVacationTaskDaysExceededSpecialPermissions(): void
    {
        $user = $this->authenticate();
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $this->vacationTaskTestService->createVacationsProject();
        $this->populateWorkerPool();

        $task = $this->createVacationTask(new Carbon('2025-08-10'), new Carbon('2025-08-17'), null, null);

        $vacationDaysExceeded = 'Cannot update vacation: allotted vacation days exceeded.';
        $this->checkUpdateVacationTaskError($vacationDaysExceeded, $task, new Carbon('2025-06-01'), new Carbon('2025-08-31'), null, null);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HEAD);
        $this->checkUpdateVacationTaskError($vacationDaysExceeded, $task, new Carbon('2025-06-01'), new Carbon('2025-08-31'), null, null);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::C_LEVEL);
        $this->checkUpdateVacationTaskError($vacationDaysExceeded, $task, new Carbon('2025-06-01'), new Carbon('2025-08-31'), null, null);

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HR);
        $this->checkUpdateVacationTask($task, new Carbon('2025-06-01'), new Carbon('2025-08-31'), null, null);
    }

    public function testUpdateVacationTaskDaysInMonthExceeded(): void
    {
        $users = $this->populateWorkerPool();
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

        $hrUser = $this->authenticate(array_pop($users));
        $this->vacationTaskTestService->assignRole($hrUser, UserSpecialRoleEnum::HR);
        $initialMonthToDays = $getMonthToDays(null);

        $daysToUse = $initialMonthToDays[1];
        $startDate = new Carbon('2026-01-01');
        while ($daysToUse > 10) {
            $days = min(14, $daysToUse - 2);
            $this->createVacationTask($startDate, $startDate->copy()->addDays($days), array_pop($users)->id, null);
            $daysToUse -= $days;
        }
        $user = array_pop($users);
        $task = $this->createVacationTask($startDate, $startDate->copy()->addDays($daysToUse), $user->id, null);

        $user = $this->authenticate($user);
        $error = 'Cannot update vacation: max vacation days in January exceeded.';
        $this->checkUpdateVacationTaskError($error, $task, $startDate, $startDate->copy()->addDays($daysToUse + 1), null, null);

        // check most special roles don't allow updating over monthly limit
        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HEAD);
        $this->checkUpdateVacationTaskError($error, $task, $startDate, $startDate->copy()->addDays($daysToUse + 1), null, null);
        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::DIRECTOR);
        $this->checkUpdateVacationTaskError($error, $task, $startDate, $startDate->copy()->addDays($daysToUse + 1), null, null);
        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::C_LEVEL);
        $this->checkUpdateVacationTaskError($error, $task, $startDate, $startDate->copy()->addDays($daysToUse + 1), null, null);

        // check HR can update over limit
        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HR);
        $this->checkUpdateVacationTask($task, $startDate, $startDate->copy()->addDays($daysToUse + 1), null, null);
        $this->vacationTaskTestService->assignRole($user, null);
        $this->checkUpdateVacationTaskError($error, $task, $startDate, $startDate->copy()->addDays($daysToUse + 1), null, null);

        // check limit doesn't affect non-production worker
        $user->is_production_worker = false;
        $user->save();
        $this->checkUpdateVacationTask($task, $startDate, $startDate->copy()->addDays($daysToUse + 1), null, null);
    }

    public function testCreateVacationTaskValidationErrors(): void
    {
        $guild = Guild::factory()->create();
        $users = [];
        for ($i = 0; $i < 4; ++$i) {
            $users[] = User::factory()->create(['is_production_worker' => true, 'guild_id' => $guild->id]);
        }

        $user = $this->authenticate(array_pop($users));
        Carbon::setTestNow(new Carbon('2025-03-10'));
        $this->vacationTaskTestService->createVacationsProject();

        $this->vacationTaskTestService->assignRole($user, UserSpecialRoleEnum::HR);

        $task = Task::query()->find($this->createVacationTask(new Carbon('2025-11-01'), new Carbon('2025-11-07'), null, null)['id']);

        $checkValidationErrors = function (Task $task, array $expectedValidationErrors): void {
            $queryParameters = $this->taskTestService->makeSingleTaskQueryParameters($task->id, 'validation_errors');
            $response = $this->postJson('/graphql', $queryParameters);
            $json = $response->assertStatus(200)->json();
            $errors = $json['data']['tasks']['data'][0]['validation_errors'] ?? null;
            $this->assertEqualsCanonicalizing($expectedValidationErrors, $errors);
        };

        $checkValidationErrors($task, []);
        $restriction = $this->vacationTaskTestService->createVacationRestriction(2025, new Carbon('2025-11-01'), new Carbon('2025-11-20'), VacationRestrictionType::BAN);
        $checkValidationErrors($task, ['Отпуск находится в недоступном для отпусков периоде']);

        $this->updateVacationTask($task, new Carbon('2025-10-01'), new Carbon('2025-11-20'), null, null);
        $checkValidationErrors($task, [
            'Отпуск находится в недоступном для отпусков периоде',
            'Превышено допустимое количество дней отпуска в году',
        ]);
        $restriction->delete();

        $this->createVacationTask(new Carbon('2025-11-01'), new Carbon('2025-11-16'), array_pop($users)->id, null);
        $checkValidationErrors($task, [
            'Превышено допустимое количество дней отпуска в году',
            'Конфликт с отпуском других сотрудников',
        ]);

        foreach ($users as $otherUser) {
            $this->createVacationTask(new Carbon('2026-02-01'), new Carbon('2026-02-28'), $otherUser->id, null);
        }
        $wave = $this->vacationTaskTestService->createVacationWave(2026, Carbon::now(), Carbon::now()->addWeek());
        $this->vacationTaskTestService->addUserToVacationWave($user, $wave);
        $task = $this->createVacationTask(new Carbon('2026-02-01'), new Carbon('2026-02-28'), $user->id, null);
        $checkValidationErrors($task, [
            'Конфликт с отпуском других сотрудников',
            'Превышено допустимое количество дней отпуска в месяце',
        ]);
    }

    private function checkUpdateVacationTaskError(string $error, Task $task, ?Carbon $startDate, ?Carbon $dueDate, ?string $description, ?string $status): void
    {
        $parameters = $this->taskTestService->makeUpdateVacationTaskParameters($task->id, $description, $startDate, $dueDate, $status);
        $response = $this->postJson('/graphql', $parameters);
        $json = $response->assertStatus(200)->json();
        $this->assertEquals($error, $json['errors'][0]['message']);
    }

    private function checkUpdateVacationTask(Task $task, ?Carbon $startDate, ?Carbon $dueDate, ?string $description, ?string $status): void
    {
        $data = $this->updateVacationTask($task, $startDate, $dueDate, $description, $status);

        $this->assertEquals($description ?? $task->description, $data['description']);
        $this->assertEquals($status ?? $task->status, $data['status']);
        $this->assertEquals(($startDate ?? $task->start_date)->format('Y-m-d'), $data['start_date']);
        $this->assertEquals(($dueDate ?? $task->due_date)->format('Y-m-d'), $data['due_date']);

        $task->refresh();
    }

    private function updateVacationTask(Task $task, ?Carbon $startDate, ?Carbon $dueDate, ?string $description, ?string $status): array
    {
        $parameters = $this->taskTestService->makeUpdateVacationTaskParameters($task->id, $description, $startDate, $dueDate, $status);
        $response = $this->postJson('/graphql', $parameters);
        $json = $response->assertStatus(200)->json();
        $data = $json['data']['updateVacationTaskMutation'] ?? null;
        $this->assertNotNull($data);

        return $data;
    }

    private function createVacationTask(Carbon $startDate, Carbon $dueDate, ?int $forUserId, ?string $description): Task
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

        return Task::query()->findOrFail($data['id']);
    }

    /** @return list<User> */
    private function populateWorkerPool(): array
    {
        $users = [];
        for ($i = 0; $i < 20; ++$i) { // create more users to have bigger per-month limits
            $users[] = User::factory()->create(['is_production_worker' => true, 'guild_id' => null]);
        }
        return $users;
    }
}
