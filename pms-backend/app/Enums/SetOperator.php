<?php

declare(strict_types=1);

namespace App\Enums;

enum SetOperator: string
{
    case IN = 'IN';
    case NOT_IN = 'NOT_IN';
}
