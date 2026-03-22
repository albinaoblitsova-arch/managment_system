<?php

declare(strict_types=1);

namespace App\Enums\CustomFields;

enum CfDropdownFailReason: string
{
    case ChooseOthers = 'Выбрали других';
    case DoItThemselves = 'Делают сами';
    case Expensive = 'Дорого';
    case NeedDisappeared = 'Исчезла потребность';
    case NotInterested = 'Нам не интересно';
    case ImpossibleToMake = 'Невозможно сделать';
    case NoBudget = 'Не дали бюджет';
    case NoSpecialists = 'Нет нужных спецов';
    case Probivon = 'Пробивон';
    case ProjectFrozenOrPaused = 'Проект заморожен/на паузе';
    case Disappeared = 'Пропали';
}
