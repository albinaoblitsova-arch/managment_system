<?php

declare(strict_types=1);

namespace App\Enums\CustomFields;

enum CfDropdownScope: string
{
    case Addition = 'Addition';
    case Bug = 'Bug';
    case Change = 'Change';
}
