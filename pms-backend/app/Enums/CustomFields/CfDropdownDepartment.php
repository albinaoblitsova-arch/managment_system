<?php

declare(strict_types=1);

namespace App\Enums\CustomFields;

enum CfDropdownDepartment: string
{
    case Administration = 'Administration';
    case BD = 'BD';
    case DA = 'DA';
    case Dev = 'Dev';
}
