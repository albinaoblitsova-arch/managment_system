<?php

declare(strict_types=1);

namespace App\Enums\CustomFields;

enum CfDropdownClientNovelty: string
{
    case Existing = 'Existing';
    case New = 'New';
}
