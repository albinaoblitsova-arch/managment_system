<?php

declare(strict_types=1);

namespace App\Models\Vacations;

use App\Enums\VacationDateRangeTypeEnum;
use Carbon\Carbon;
use JsonSerializable;

class VacationDateRange implements JsonSerializable
{
    public function __construct(
        private Carbon $startDate,
        private Carbon $endDate,
        private readonly VacationDateRangeTypeEnum $type,
    ) {}

    public function getStartDate(): Carbon
    {
        return $this->startDate->copy();
    }

    public function getEndDate(): Carbon
    {
        return $this->endDate->copy();
    }

    public function getType(): VacationDateRangeTypeEnum
    {
        return $this->type;
    }

    public function updateStartDate(Carbon $newStartDate): void
    {
        $this->startDate = $newStartDate->copy();
    }

    public function updateEndDate(Carbon $newEndDate): void
    {
        $this->endDate = $newEndDate->copy();
    }

    public function hasCollapsed(): bool
    {
        return $this->startDate->greaterThan($this->endDate);
    }

    public function intersects(Carbon $startDate, Carbon $endDate): bool
    {
        return $this->startDate->lessThanOrEqualTo($endDate) && $this->endDate->greaterThanOrEqualTo($startDate);
    }

    public function jsonSerialize(): array
    {
        return [
            $this->startDate,
            $this->endDate,
            $this->type,
        ];
    }
}
