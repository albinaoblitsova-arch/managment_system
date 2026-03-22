<?php

declare(strict_types=1);

namespace App\Enums;

enum VacationSubTaskType: string
{
    case APPROVE = 'Согласовать';
    case TRANSFER_RESPONSIBILITIES = 'Передать дела';
}
