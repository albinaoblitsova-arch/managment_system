<?php

declare(strict_types=1);

namespace App\Enums\CustomFields;

enum CfDropdownTaskType: string
{
    case OneCee = '1С';
    case Analytics = 'Analytics';
    case Android = 'Android';
    case Backend = 'Backend';
    case CM = 'CM';
    case Content = 'Content';
    case Design = 'Design';
    case DevOps = 'DevOps';
    case DM = 'DM';
    case DPM = 'DPM';
    case DS = 'DS';
    case Frontend = 'Frontend';
    case GD = 'GD';
    case iOS = 'iOS';
    case MPM = 'MPM';
    case PM = 'PM';
    case PromptEn = 'Prompt En';
    case QC = 'QC';
    case Support = 'Support';
    case Tech = 'Tech';
}
