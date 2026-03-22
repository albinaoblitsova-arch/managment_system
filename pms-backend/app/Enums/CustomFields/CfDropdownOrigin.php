<?php

declare(strict_types=1);

namespace App\Enums\CustomFields;

enum CfDropdownOrigin: string
{
    case ClientViaDev = 'Client via Dev';
    case ClientViaMarketing = 'Client via Marketing';
    case ClientViaSupport = 'Client via Support';
    case Marketing = 'Marketing';
    case Support = 'Support';
    case UserViaDev = 'User via Dev';
    case UserViaSupport = 'User via Support';
}
