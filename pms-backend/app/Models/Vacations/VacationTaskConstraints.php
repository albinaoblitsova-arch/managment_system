<?php

declare(strict_types=1);

namespace App\Models\Vacations;

use App\Enums\VacationTaskPermissionEnum;
use App\Models\User;

readonly class VacationTaskConstraints
{
    /**
     * @param list<VacationTaskPermissionEnum>              $permissions
     * @param list<VacationDateRange>                       $ranges
     * @param array<int, VacationDaysRemainingInMonth>|null $monthToVacationDaysRemainingThisYear
     * @param array<int, VacationDaysRemainingInMonth>|null $monthToVacationDaysRemainingNextYear
     */
    public function __construct(
        private User $user,
        private int $daysLeftThisYear,
        private int $daysLeftNextYear,
        private array $permissions,
        private array $ranges,
        private ?array $monthToVacationDaysRemainingThisYear,
        private ?array $monthToVacationDaysRemainingNextYear,
    ) {}

    public function getUser(): User
    {
        return $this->user;
    }

    public function getDaysLeftThisYear(): int
    {
        return $this->daysLeftThisYear;
    }

    public function getDaysLeftNextYear(): int
    {
        return $this->daysLeftNextYear;
    }

    /** @return list<VacationTaskPermissionEnum> */
    public function getPermissions(): array
    {
        return $this->permissions;
    }

    /** @return list<VacationDateRange> */
    public function getRanges(): array
    {
        return $this->ranges;
    }

    /** @return array<int, VacationDaysRemainingInMonth>|null */
    public function getMonthToVacationDaysRemainingThisYear(): ?array
    {
        return $this->monthToVacationDaysRemainingThisYear;
    }

    /** @return array<int, VacationDaysRemainingInMonth>|null */
    public function getMonthToVacationDaysRemainingNextYear(): ?array
    {
        return $this->monthToVacationDaysRemainingNextYear;
    }
}
