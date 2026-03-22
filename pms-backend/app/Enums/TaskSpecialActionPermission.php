<?php

declare(strict_types=1);

namespace App\Enums;

enum TaskSpecialActionPermission: string
{
    case CAN_CHANGE_STATUS = 'CAN_CHANGE_STATUS';
    case CAN_CHANGE_START_DATE = 'CAN_CHANGE_START_DATE';
    case CAN_CHANGE_DUE_DATE = 'CAN_CHANGE_DUE_DATE';
}
