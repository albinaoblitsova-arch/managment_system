<?php

declare(strict_types=1);

namespace App\Enums;

enum GuildPermissionType: string
{
    case LOG_TIME_IN_DISTANT_PAST_FOR_ALL = 'log_time_in_distant_past_for_all';
    case LOG_TIME_IN_PRESENT_FOR_ALL = 'log_time_in_present_for_all';
    case LOG_TIME_IN_DISTANT_PAST_FOR_SELF = 'log_time_in_distant_past_for_self';
}
