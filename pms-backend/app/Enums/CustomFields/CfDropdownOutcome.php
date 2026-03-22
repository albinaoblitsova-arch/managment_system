<?php

declare(strict_types=1);

namespace App\Enums\CustomFields;

enum CfDropdownOutcome: string
{
    case Lost = 'Lost';
    case Won = 'Won';
}
