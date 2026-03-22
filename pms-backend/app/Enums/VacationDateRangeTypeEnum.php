<?php

declare(strict_types=1);

namespace App\Enums;

enum VacationDateRangeTypeEnum: string
{
    case ALLOWED = 'ALLOWED';
    case ALLOWED_WITH_WARNING = 'ALLOWED_WITH_WARNING';
    case BANNED_GUILD_CONFLICTS_RED = 'BANNED_GUILD_CONFLICTS_RED';
    case BANNED_OTHER_REASONS_GREY = 'BANNED_OTHER_REASONS_GREY';
}
