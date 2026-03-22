<?php

declare(strict_types=1);

namespace App\Services\VacationTaskConstraints;

class VacationRemainingDaysInMonthExceededError extends VacationConstraintsError
{
    public function __construct(public readonly int $month)
    {
        parent::__construct();
    }
}
