<?php

declare(strict_types=1);

namespace App\Enums;

enum TaskType: int
{
    case REGULAR = 0;
    case VACATION = 1;
    case BIRTHDAY = 2;
}
