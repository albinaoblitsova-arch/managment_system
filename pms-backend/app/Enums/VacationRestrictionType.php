<?php

declare(strict_types=1);

namespace App\Enums;

enum VacationRestrictionType: int
{
    case BAN = 0;
    case WARNING = 1;
}
