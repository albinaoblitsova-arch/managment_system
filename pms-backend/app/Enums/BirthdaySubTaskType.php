<?php

declare(strict_types=1);

namespace App\Enums;

enum BirthdaySubTaskType: string
{
    case CREATE_AVATAR = 'Создать аватарку';
    case ORDER_FOOD = 'Заказать доставку';
    case ORGANIZE_CONGRATULATION = 'Организовать поздравление';
}
