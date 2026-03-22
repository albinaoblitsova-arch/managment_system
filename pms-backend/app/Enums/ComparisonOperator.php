<?php

declare(strict_types=1);

namespace App\Enums;

enum ComparisonOperator: string
{
    case EQ = '=';
    case NEQ = '!=';
    case GT = '>';
    case LT = '<';
    case GTE = '>=';
    case LTE = '<=';
}
