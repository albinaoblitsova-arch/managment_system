<?php

declare(strict_types=1);

namespace App\Enums;

enum UserSpecialRoleEnum: int
{
    case HR = 0;
    case HEAD = 1;
    case DIRECTOR = 2;
    case C_LEVEL = 3;
}
