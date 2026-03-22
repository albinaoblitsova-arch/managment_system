<?php

declare(strict_types=1);

namespace App\Enums\CustomFields;

enum CfDropdownProjectType: string
{
    case Cashback = 'Cashback';
    case Context = 'Context';
    case DesignFix = 'Design Fix';
    case DevFix = 'Dev Fix';
    case DevTM = 'Dev TM';
    case DigitalAgency = 'Digital Agency';
    case Email = 'Email';
    case IG = 'IG';
    case SEO = 'SEO';
    case Support = 'Support';
}
