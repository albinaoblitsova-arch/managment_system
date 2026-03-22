<?php

declare(strict_types=1);

namespace App\Models\Vacations;

readonly class VacationDaysRemainingInMonth
{
    public function __construct(public int $month, public int $totalDays, public int $remainingDays) {}
}
