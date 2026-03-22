<?php

declare(strict_types=1);

namespace App\Enums\CustomFields;

enum CfDropdownSource: string
{
    case TwoGIS = '2ГИС';
    case AGIMA = 'AGIMA';
    case ColdCalling = 'Cold Calling';
    case DTass = 'DTass';
    case FarPost = 'FarPost';
    case Galera = 'Galera';
    case GITEX = 'GITEX';
    case Instagram = 'Instagram';
    case Recommendation = 'Recommendation';
    case Upselling = 'Upselling';
    case Authorship = 'Авторство';
    case Bastin = 'Бастин';
    case Beeline = 'Билайн';
    case Incoming = 'Входящая';
    case Events = 'Мероприятия';
    case RepeatOrder = 'Повторный заказ';
    case InternetSearch = 'Поиск в интернете';
    case RunetRating = 'Рейтинг рунета';
    case MarketingSite = 'Сайт маркетинга';
}
