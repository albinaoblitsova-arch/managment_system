<?php

declare(strict_types=1);

namespace App\Services\VacationTaskConstraints;

use App\Enums\TaskType;
use App\Enums\UserSpecialRoleEnum;
use App\Enums\VacationDateRangeTypeEnum;
use App\Enums\VacationRestrictionType;
use App\Enums\VacationTaskPermissionEnum;
use App\Models\Task;
use App\Models\User;
use App\Models\Vacations\Vacation;
use App\Models\Vacations\VacationDateRange;
use App\Models\Vacations\VacationDaysRemainingInMonth;
use App\Models\Vacations\VacationRestriction;
use App\Models\Vacations\VacationTaskConstraints;
use Carbon\Carbon;
use Generator;
use Illuminate\Database\Eloquent\Collection;
use Throwable;

class VacationTaskConstraintsService
{
    private const int VACATION_DAYS_PER_USER_PER_YEAR = 28;
    private const string SUPPORT_MANAGERS_GUILD_NAME = 'Support Managers';
    private const float SUPPORT_MANAGERS_VACATION_DAY_WEIGHT = 0.5;

    /** @return list<VacationTaskPermissionEnum> */
    public function getRequiredPermissionsList(User $currentUser, User $forUser, Task $vacation): array
    {
        $forUser->loadMissing('guild');

        $startDate = $vacation->start_date;
        $endDate = $vacation->due_date;

        $constraints = $this->getConstraints($currentUser, $forUser, $vacation);
        $permissionsNeeded = array_values($this->getRequiredRangePermissionsSet($constraints, $startDate, $endDate));

        $thisYearChunk = $this->getThisYearChunk($startDate, $endDate);
        $nextYearChunk = $this->getNextYearChunk($startDate, $endDate);
        if (
            $this->exceedsDaysLeft($thisYearChunk, $constraints->getDaysLeftThisYear())
            || $this->exceedsDaysLeft($nextYearChunk, $constraints->getDaysLeftNextYear())
        ) {
            $permissionsNeeded[] = VacationTaskPermissionEnum::EXCEED_DAYS_LEFT;
        }

        $thisYearMonthList = $this->getRemainingDaysInMonthExceededMonths($thisYearChunk, $constraints->getMonthToVacationDaysRemainingThisYear(), $forUser);
        $nextYearMonthList = $this->getRemainingDaysInMonthExceededMonths($nextYearChunk, $constraints->getMonthToVacationDaysRemainingNextYear(), $forUser);
        if ($thisYearMonthList !== [] || $nextYearMonthList !== []) {
            $permissionsNeeded[] = VacationTaskPermissionEnum::EXCEED_REMAINING_DAYS_IN_MONTH;
        }

        return $permissionsNeeded;
    }

    public function checkConstraints(
        User $currentUser,
        Carbon $startDate,
        Carbon $endDate,
        User $forUser,
        ?Task $vacationToExclude,
    ): void {
        $forUser->loadMissing('guild');

        $constraints = $this->getConstraints($currentUser, $forUser, $vacationToExclude);
        $permissions = $constraints->getPermissions();

        $permissionsNeededSet = $this->getRequiredRangePermissionsSet($constraints, $startDate, $endDate);

        $redPermission = VacationTaskPermissionEnum::IGNORE_BANNED_GUILD_CONFLICTS_RED;
        $greyPermission = VacationTaskPermissionEnum::IGNORE_BANNED_OTHER_REASONS_GREY;
        if (isset($permissionsNeededSet[$redPermission->value]) && !in_array($redPermission, $permissions, true)) {
            throw new GuildConflictError();
        }
        if (isset($permissionsNeededSet[$greyPermission->value]) && !in_array($greyPermission, $permissions, true)) {
            throw new CannotCreateVacationForOtherReasonsError();
        }

        $thisYearChunk = $this->getThisYearChunk($startDate, $endDate);
        $nextYearChunk = $this->getNextYearChunk($startDate, $endDate);
        if (!in_array(VacationTaskPermissionEnum::EXCEED_DAYS_LEFT, $permissions, true)) {
            if ($this->exceedsDaysLeft($thisYearChunk, $constraints->getDaysLeftThisYear())) {
                throw new VacationDaysExceededError();
            }
            if ($this->exceedsDaysLeft($nextYearChunk, $constraints->getDaysLeftNextYear())) {
                throw new VacationDaysExceededError();
            }
        }

        if (!in_array(VacationTaskPermissionEnum::EXCEED_REMAINING_DAYS_IN_MONTH, $permissions, true)) {
            $months = $this->getRemainingDaysInMonthExceededMonths($thisYearChunk, $constraints->getMonthToVacationDaysRemainingThisYear(), $forUser);
            if ($months !== []) {
                throw new VacationRemainingDaysInMonthExceededError($months[0]);
            }
            $months = $this->getRemainingDaysInMonthExceededMonths($nextYearChunk, $constraints->getMonthToVacationDaysRemainingNextYear(), $forUser);
            if ($months !== []) {
                throw new VacationRemainingDaysInMonthExceededError($months[0]);
            }
        }
    }

    public function getConstraints(User $currentUser, User $forUser, ?Task $vacationToExclude): VacationTaskConstraints
    {
        $minPossibleStartDate = Carbon::today();
        $maxPossibleEndDate = Carbon::today()->startOfYear()->addYears(2)->subDay();
        $thisYear = $minPossibleStartDate->year;
        $nextYear = $maxPossibleEndDate->year;

        $restrictions = VacationRestriction::query()
            ->whereIn('year', [$thisYear, $nextYear])
            ->orderBy('start_date')
            ->get();

        $vacations = $this->getVacations($thisYear, $nextYear, $vacationToExclude);
        $ownVacations = array_filter($vacations, fn (Vacation $vacation): bool => $vacation->hasAssignee($forUser->id));

        $mergeListsOfRanges = function (array $listOfLists): array {
            if ($listOfLists === []) {
                return [];
            }
            $count = count($listOfLists);
            $result = $listOfLists[0];
            $index = 1;
            while ($index < $count) {
                $result = $this->mergeRanges($result, $listOfLists[$index++]);
            }
            return $result;
        };

        $ranges = $mergeListsOfRanges([
            $this->getSortedGreyRanges($restrictions, $forUser, $minPossibleStartDate, $nextYear),
            $this->getSortedRedRanges($vacations, $forUser, $minPossibleStartDate, $maxPossibleEndDate),
            $this->getSortedAllowedWithWarningRanges($restrictions),
            [new VacationDateRange($minPossibleStartDate, $maxPossibleEndDate, VacationDateRangeTypeEnum::ALLOWED)],
        ]);

        return new VacationTaskConstraints(
            $forUser,
            $this->getVacationDaysLeft($ownVacations, $thisYear),
            $this->getVacationDaysLeft($ownVacations, $nextYear),
            $this->getPermissions($currentUser),
            $ranges,
            $this->getMonthToVacationDaysRemaining($forUser, $thisYear, $vacations, $restrictions),
            $this->getMonthToVacationDaysRemaining($forUser, $nextYear, $vacations, $restrictions),
        );
    }

    /** @return array<string, VacationTaskPermissionEnum> */
    private function getRequiredRangePermissionsSet(VacationTaskConstraints $constraints, Carbon $startDate, Carbon $endDate): array
    {
        $permissionsNeededSet = [];
        foreach ($constraints->getRanges() as $range) {
            if ($range->intersects($startDate, $endDate)) {
                $type = $range->getType();
                if ($type === VacationDateRangeTypeEnum::BANNED_GUILD_CONFLICTS_RED) {
                    $permission = VacationTaskPermissionEnum::IGNORE_BANNED_GUILD_CONFLICTS_RED;
                    $permissionsNeededSet[$permission->value] = $permission;
                } elseif ($type === VacationDateRangeTypeEnum::BANNED_OTHER_REASONS_GREY) {
                    $permission = VacationTaskPermissionEnum::IGNORE_BANNED_OTHER_REASONS_GREY;
                    $permissionsNeededSet[$permission->value] = $permission;
                }
            }
        }
        return $permissionsNeededSet;
    }

    private function exceedsDaysLeft(VacationDateRange $chunk, int $daysLeft): bool
    {
        if ($chunk->hasCollapsed()) {
            return false;
        }
        return $daysLeft < $this->calculateDiffInDays($chunk->getStartDate(), $chunk->getEndDate());
    }

    /** @param array<int, VacationDaysRemainingInMonth>|null $monthToDaysRemaining */
    private function getRemainingDaysInMonthExceededMonths(VacationDateRange $chunk, ?array $monthToDaysRemaining, User $forUser): array
    {
        $result = [];
        if (!$chunk->hasCollapsed() && $monthToDaysRemaining !== null) {
            $isSupportManager = $forUser->guild?->name === self::SUPPORT_MANAGERS_GUILD_NAME;
            $dayWeight = $isSupportManager ? self::SUPPORT_MANAGERS_VACATION_DAY_WEIGHT : 1.0;
            foreach ($this->calculateMonthToDays($chunk->getStartDate(), $chunk->getEndDate()) as $month => $requestedDays) {
                if ($requestedDays * $dayWeight > $monthToDaysRemaining[$month]->remainingDays) {
                    $result[] = $month;
                }
            }
        }
        return $result;
    }

    private function getThisYearChunk(Carbon $startDate, Carbon $endDate): VacationDateRange
    {
        /** @var Carbon $endDateThisYear */
        $endDateThisYear = min($endDate, Carbon::today()->addYear()->startOfYear()->subDay());
        return new VacationDateRange($startDate, $endDateThisYear, VacationDateRangeTypeEnum::ALLOWED);
    }

    private function getNextYearChunk(Carbon $startDate, Carbon $endDate): VacationDateRange
    {
        /** @var Carbon $startDateNextYear */
        $startDateNextYear = max(Carbon::today()->addYear()->startOfYear(), $startDate);
        return new VacationDateRange($startDateNextYear, $endDate, VacationDateRangeTypeEnum::ALLOWED);
    }

    /** @return list<Vacation> */
    private function getVacations(int $thisYear, int $nextYear, ?Task $vacationToExclude): array
    {
        $vacationsQuery = Task::query()
            ->with(['assignees.specialRoles', 'assignees.guild'])
            ->where('type', TaskType::VACATION)
            ->where('due_date', '>=', Carbon::createFromDate($thisYear, 1, 1)->startOfDay())
            ->where('start_date', '<', Carbon::createFromDate($nextYear + 1, 1, 1)->startOfDay())
            ->orderBy('start_date');

        if ($vacationToExclude !== null) {
            $vacationsQuery->where('id', '<>', $vacationToExclude->id);
        }

        $result = [];
        foreach ($vacationsQuery->get() as $vacation) {
            $result[] = new Vacation($vacation);
        }
        return $result;
    }

    /** @param list<Vacation> $ownVacations */
    private function getVacationDaysLeft(array $ownVacations, int $year): int
    {
        $daysUsed = 0;
        foreach ($ownVacations as $vacation) {
            $period = $this->clampByYear($vacation, $year);
            if ($period !== null) {
                $daysUsed += $this->calculateDiffInDays($period->getStartDate(), $period->getEndDate());
            }
        }
        return self::VACATION_DAYS_PER_USER_PER_YEAR - $daysUsed; // negative numbers are kept on purpose
    }

    private function clampByYear(Vacation $vacation, int $year): ?VacationDateRange
    {
        if ($vacation->getStartDate()->year > $year || $vacation->getEndDate()->year < $year) {
            return null;
        }

        $firstDayOfYear = Carbon::createFromDate($year, 1, 1)->startOfDay();
        $lastDayOfYear = Carbon::createFromDate($year + 1, 1, 1)->startOfDay()->subDay();

        /** @var Carbon $start */
        $start = max($vacation->getStartDate(), $firstDayOfYear);
        /** @var Carbon $end */
        $end = min($vacation->getEndDate(), $lastDayOfYear);

        return new VacationDateRange($start, $end, VacationDateRangeTypeEnum::ALLOWED);
    }

    private function calculateDiffInDays(Carbon $start, Carbon $end): int
    {
        return (int)round($end->diffInDays($start, true)) + 1;
    }

    /** @return list<VacationTaskPermissionEnum> */
    private function getPermissions(User $currentUser): array
    {
        $rolesThatCanIgnoreGuildConflicts = [
            UserSpecialRoleEnum::HEAD,
            UserSpecialRoleEnum::DIRECTOR,
            UserSpecialRoleEnum::C_LEVEL,
        ];

        $permissions = [];
        if ($currentUser->isHr()) {
            $permissions = [
                VacationTaskPermissionEnum::CAN_CREATE_FOR_OTHER_PEOPLE,
                VacationTaskPermissionEnum::CAN_UPDATE_FOR_OTHER_PEOPLE,
                VacationTaskPermissionEnum::EXCEED_DAYS_LEFT,
                VacationTaskPermissionEnum::EXCEED_REMAINING_DAYS_IN_MONTH,
                VacationTaskPermissionEnum::IGNORE_BANNED_GUILD_CONFLICTS_RED,
                VacationTaskPermissionEnum::IGNORE_BANNED_OTHER_REASONS_GREY,
            ];
        } elseif ($currentUser->specialRoles->whereIn('role', $rolesThatCanIgnoreGuildConflicts)->isNotEmpty()) {
            $permissions = [
                VacationTaskPermissionEnum::IGNORE_BANNED_GUILD_CONFLICTS_RED,
            ];
        }
        return $permissions;
    }

    /**
     * @param list<VacationRestriction> $restrictions
     *
     * @return list<VacationDateRange>
     */
    private function getSortedGreyRanges(Collection $restrictions, User $forUser, Carbon $minPossibleStartDate, int $nextYear): array
    {
        $rangeType = VacationDateRangeTypeEnum::BANNED_OTHER_REASONS_GREY;

        $ranges = [];
        $startOfYear = $minPossibleStartDate->copy()->startOfYear();
        if ($startOfYear->lessThan($minPossibleStartDate)) {
            $ranges[] = new VacationDateRange($startOfYear, $minPossibleStartDate->copy()->subDay(), $rangeType);
        }

        $newEmploymentBanLiftedDate = null;
        if ($forUser->current_employment_start_date !== null) {
            $newEmploymentBanLiftedDate = $forUser->current_employment_start_date->copy()->addMonths(6);
        }
        if ($newEmploymentBanLiftedDate !== null && $newEmploymentBanLiftedDate->greaterThan($minPossibleStartDate)) {
            $ranges[] = new VacationDateRange($minPossibleStartDate, $newEmploymentBanLiftedDate->subDay(), $rangeType);
        }

        /** @var VacationRestriction $restriction */
        foreach ($restrictions->where('type', VacationRestrictionType::BAN) as $restriction) {
            $ranges[] = new VacationDateRange($restriction->start_date, $restriction->end_date, $rangeType);
        }

        $hasUserVacationWaveStarted = $forUser->vacationWaves()
            ->where('year_to_plan', $nextYear)
            ->where('is_active', true)
            ->where('start_date', '<=', Carbon::today())
            ->exists();
        $nextYearFirstDay = Carbon::createFromDate($nextYear, 1, 1)->startOfYear();
        $nextYearLastDay = $nextYearFirstDay->copy()->addYear()->subDay();
        if (!$hasUserVacationWaveStarted) {
            $ranges[] = new VacationDateRange($nextYearFirstDay, $nextYearLastDay, $rangeType);
        }

        if (!$forUser->is_eligible_for_vacation) {
            $ranges[] = new VacationDateRange($startOfYear, $nextYearLastDay, $rangeType);
        }

        return $this->squashAndSortRanges($ranges);
    }

    /**
     * @param list<VacationRestriction> $restrictions
     *
     * @return list<VacationDateRange>
     */
    private function getSortedAllowedWithWarningRanges(Collection $restrictions): array
    {
        $ranges = [];
        /** @var VacationRestriction $restriction */
        foreach ($restrictions->where('type', VacationRestrictionType::WARNING) as $restriction) {
            $ranges[] = new VacationDateRange($restriction->start_date, $restriction->end_date, VacationDateRangeTypeEnum::ALLOWED_WITH_WARNING);
        }
        return $this->squashAndSortRanges($ranges);
    }

    /** @param list<Vacation> $vacations */
    private function getSortedRedRanges(
        array $vacations,
        User $forUser,
        Carbon $minPossibleStartDate,
        Carbon $maxPossibleEndDate,
    ): array {
        $rangeType = VacationDateRangeTypeEnum::BANNED_GUILD_CONFLICTS_RED;

        $ranges = [];

        $checkGuildConflicts = $forUser->guild_id !== null;
        if ($checkGuildConflicts) {
            $userIdToFTE = User::query()
                ->whereNull('deactivated_at')
                ->where('guild_id', $forUser->guild_id)
                ->pluck('full_time_equivalent', 'id');
            $guildTotalFTE = $userIdToFTE->sum();

            /** @var list<Vacation> $guildVacations */
            $guildVacations = array_filter($vacations, fn (Vacation $vacation): bool => $vacation->isForGuild($forUser->guild_id));
            if ($userIdToFTE->count() >= 5 && $guildTotalFTE > 4.0) {
                foreach ($this->collectRegularGuildRedRanges($guildVacations, $forUser, $guildTotalFTE, $minPossibleStartDate, $maxPossibleEndDate) as $range) {
                    $ranges[] = $range;
                }
            } else {
                foreach ($guildVacations as $vacation) {
                    $ranges[] = new VacationDateRange($vacation->getStartDate(), $vacation->getEndDate(), $rangeType);
                }
            }
        }

        $specialRoles = [UserSpecialRoleEnum::C_LEVEL, UserSpecialRoleEnum::DIRECTOR];
        $checkRoleConflicts = $forUser->specialRoles()->whereIn('role', $specialRoles)->exists();
        if ($checkRoleConflicts) {
            $hasSpecialRoleAssignees = function (Vacation $vacation) use ($specialRoles): bool {
                $result = false;
                foreach ($vacation->getAssignees() as $assignee) {
                    foreach ($assignee->specialRoles as $role) {
                        $result = $result || in_array($role->role, $specialRoles, true);
                    }
                }
                return $result;
            };
            /** @var Vacation $vacation */
            foreach (array_filter($vacations, $hasSpecialRoleAssignees) as $vacation) {
                $ranges[] = new VacationDateRange($vacation->getStartDate(), $vacation->getEndDate(), $rangeType);
            }
        }

        return $this->squashAndSortRanges($ranges);
    }

    /** @param list<Vacation> $guildVacations */
    private function collectRegularGuildRedRanges(
        array $guildVacations,
        User $forUser,
        float $guildTotalFTE,
        Carbon $minPossibleStartDate,
        Carbon $maxPossibleEndDate,
    ): Generator {
        $dateToTotalFTE = [];
        foreach ($guildVacations as $vacation) {
            $date = $vacation->getStartDate();
            while ($date->lessThanOrEqualTo($vacation->getEndDate())) {
                foreach ($vacation->getGuildAssignees($forUser->guild_id) as $assignee) {
                    $dateKey = $date->format('Y.m.d');
                    $dateToTotalFTE[$dateKey] = ($dateToTotalFTE[$dateKey] ?? 0.0) + $assignee->full_time_equivalent;
                }
                $date->addDay();
            }
        }
        $maxTotalFTE = round($guildTotalFTE * 20.0 / 100.0); // не более 20% суммарного FTE гильдии

        $date = $minPossibleStartDate->copy();
        $rangeType = VacationDateRangeTypeEnum::BANNED_GUILD_CONFLICTS_RED;
        $redRangeStartsDate = null;
        while ($date->lessThanOrEqualTo($maxPossibleEndDate)) {
            $dateTotalFTE = $dateToTotalFTE[$date->format('Y.m.d')] ?? 0;
            if ($dateTotalFTE + $forUser->full_time_equivalent > $maxTotalFTE) {
                if ($redRangeStartsDate === null) {
                    // нашли первый день с превышением, сохраняем его как начальную точку
                    $redRangeStartsDate = $date->copy();
                }
            } elseif ($redRangeStartsDate !== null) {
                // нашли окончание периода с превышением, записываем закончившийся период
                yield new VacationDateRange($redRangeStartsDate, $date->copy()->subDay(), $rangeType);
                $redRangeStartsDate = null;
            }
            $date->addDay();
        }

        if ($redRangeStartsDate !== null) {
            yield new VacationDateRange($redRangeStartsDate, $maxPossibleEndDate, $rangeType);
        }
    }

    /**
     * @param list<VacationDateRange> $ranges
     *
     * @return list<VacationDateRange>
     */
    private function squashAndSortRanges(array $ranges): array
    {
        usort($ranges, function (VacationDateRange $a, VacationDateRange $b): int {
            return $a->getStartDate() <=> $b->getStartDate();
        });

        // merges sequences:
        // [xxx][xxx] -> [xxxxxxxx]
        // .[xxxxx]...
        // ...[xxxxx]. -> .[xxxxxxx].
        // .[xxxxxx].
        // ...[xx]... -> .[xxxxxx].
        $result = [];
        if ($ranges !== []) {
            $currentRange = $ranges[0];
            foreach ($ranges as $nextRange) {
                $currentRangeEndDate = $currentRange->getEndDate();
                $nextRangeEndDate = $nextRange->getEndDate();
                if ($currentRangeEndDate->lessThan($nextRange->getStartDate()->subDay())) {
                    $result[] = $currentRange;
                    $currentRange = $nextRange;
                } elseif ($currentRangeEndDate->lessThan($nextRangeEndDate)) {
                    $currentRange->updateEndDate($nextRangeEndDate);
                }
            }
            $result[] = $currentRange;
        }
        return $result;
    }

    /**
     * @param list<VacationDateRange> $sortedTopLayerRanges
     * @param list<VacationDateRange> $sortedBottomLayerRanges
     *
     * @return list<VacationDateRange>
     */
    private function mergeRanges(array $sortedTopLayerRanges, array $sortedBottomLayerRanges): array
    {
        // this function fits bottom layer ranges between top layer ranges, trimming them if necessary:
        // top    : [xxxxx]...[xx]......[xxx].......[y][xxxx]
        // bottom : .....[rrrrrrrrrrr].........[rrrrrrrrr]...
        // result : [xxxxx][r][xx][rr]..[xxx]..[rrr][y][xxxx]
        if ($sortedTopLayerRanges === []) {
            return $sortedBottomLayerRanges;
        }
        if ($sortedBottomLayerRanges === []) {
            return $sortedTopLayerRanges;
        }

        $mergedRanges = [];
        $topIndex = 0;
        $topRange = $sortedTopLayerRanges[$topIndex];

        $recordAndAdvanceTopRange = function () use ($sortedTopLayerRanges, &$mergedRanges, &$topIndex, &$topRange): void {
            $mergedRanges[] = $topRange;
            $topRange = $sortedTopLayerRanges[++$topIndex] ?? null;
        };

        $bottomIndex = 0;
        $bottomRange = $sortedBottomLayerRanges[$bottomIndex];
        while ($bottomRange !== null) {
            while ($topRange !== null && $topRange->getEndDate()->lessThan($bottomRange->getStartDate())) {
                $recordAndAdvanceTopRange(); // record all top ranges ending before the current bottom range
            }

            if ($topRange === null) {
                $mergedRanges[] = $bottomRange;
                $bottomRange = $sortedBottomLayerRanges[++$bottomIndex] ?? null;
            } else {
                if ($bottomRange->getStartDate()->greaterThanOrEqualTo($topRange->getStartDate())) {
                    $bottomRange->updateStartDate($topRange->getEndDate()->addDay());
                }
                if (!$bottomRange->hasCollapsed()) {
                    if ($bottomRange->getEndDate()->lessThan($topRange->getStartDate())) {
                        $mergedRanges[] = $bottomRange;
                        $bottomRange = $sortedBottomLayerRanges[++$bottomIndex] ?? null;
                    } else {
                        $bottomRangeChunk = new VacationDateRange($bottomRange->getStartDate(), $topRange->getStartDate()->subDay(), $bottomRange->getType());
                        if (!$bottomRangeChunk->hasCollapsed()) {
                            $mergedRanges[] = $bottomRangeChunk;
                        }
                        $bottomRange->updateStartDate($topRange->getEndDate()->addDay());
                    }
                }
                while ($bottomRange !== null && $bottomRange->hasCollapsed()) {
                    $bottomRange = $sortedBottomLayerRanges[++$bottomIndex] ?? null;
                }
            }
        }

        while ($topRange !== null) {
            $recordAndAdvanceTopRange();
        }

        return $mergedRanges;
    }

    /**
     * @param list<Vacation>            $vacations
     * @param list<VacationRestriction> $restrictions
     *
     * @return array<int, VacationDaysRemainingInMonth>|null
     */
    private function getMonthToVacationDaysRemaining(User $forUser, int $year, array $vacations, Collection $restrictions): ?array
    {
        if (!$forUser->is_eligible_for_vacation || !$forUser->is_production_worker) {
            return null;
        }
        $dateToHours = $this->getDateToHours($year);
        if ($dateToHours === null) {
            return null;
        }

        $bannedDateSet = [];
        /** @var VacationRestriction $restriction */
        foreach ($restrictions->where('type', VacationRestrictionType::BAN) as $restriction) {
            $date = $restriction->start_date->copy();
            while ($date->lessThanOrEqualTo($restriction->end_date)) {
                $bannedDateSet[$date->format('Y-m-d')] = true;
                $date->addDay();
            }
        }
        $monthToNotBannedWorkHours = [];
        $totalNotBannedWorkHours = 0;
        foreach ($dateToHours as $dateString => $hours) {
            if (!isset($bannedDateSet[$dateString])) {
                $date = new Carbon($dateString);
                $monthToNotBannedWorkHours[$date->month] = ($monthToNotBannedWorkHours[$date->month] ?? 0) + $hours;
                $totalNotBannedWorkHours += $hours;
            }
        }

        $usersCount = User::query()
            ->whereNull('deactivated_at')
            ->where('is_eligible_for_vacation', true)
            ->where('is_production_worker', true)
            ->count();
        $totalVacationDays = $usersCount * self::VACATION_DAYS_PER_USER_PER_YEAR;

        $monthToUsedVacationDays = [];
        foreach ($vacations as $vacation) {
            $assignee = $vacation->getAssignees()[0] ?? null;
            if ($assignee !== null && $assignee->deactivated_at === null && $assignee->is_production_worker && $assignee->is_eligible_for_vacation) {
                $period = $this->clampByYear($vacation, $year);
                if ($period !== null) {
                    $isSupportManager = $assignee->guild?->name === self::SUPPORT_MANAGERS_GUILD_NAME;
                    $dayWeight = $isSupportManager ? self::SUPPORT_MANAGERS_VACATION_DAY_WEIGHT : 1.0;
                    foreach ($this->calculateMonthToDays($period->getStartDate(), $period->getEndDate()) as $month => $days) {
                        $monthToUsedVacationDays[$month] = ($monthToUsedVacationDays[$month] ?? 0.0) + $days * $dayWeight;
                    }
                }
            }
        }

        $result = [];
        for ($month = 1; $month <= 12; ++$month) {
            $fractionOfDays = 0;
            if ($totalNotBannedWorkHours !== 0) {
                $monthNotBannedWorkHours = $monthToNotBannedWorkHours[$month] ?? 0;
                $fractionOfDays = $totalVacationDays * $monthNotBannedWorkHours / $totalNotBannedWorkHours;
            }
            $roundedDays = (int)round($fractionOfDays * 1.05); // докидываем 5% запаса сверху
            $usedDays = $monthToUsedVacationDays[$month] ?? 0.0;
            $remainingDays = (int)floor($roundedDays - $usedDays);
            $result[$month] = new VacationDaysRemainingInMonth($month, $roundedDays, $remainingDays);
        }

        return $result;
    }

    private function calculateMonthToDays(Carbon $startDate, Carbon $endDate): array
    {
        $monthToDays = [];
        $date = $startDate->copy();
        while ($date->lessThanOrEqualTo($endDate)) {
            if (!isset($monthToDays[$date->month])) {
                $monthToDays[$date->month] = 0;
            }
            ++$monthToDays[$date->month];
            $date->addDay();
        }
        return $monthToDays;
    }

    private function getDateToHours(int $year): ?array
    {
        try {
            $path = sprintf('%s/WorkHours/%d_date_to_hours.json', __DIR__, $year);
            $data = file_get_contents($path, false, null);
        } catch (Throwable) {
            return null;
        }
        return json_decode($data, true, 512, JSON_THROW_ON_ERROR);
    }
}
