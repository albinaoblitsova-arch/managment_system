<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\Common\CfDropdownEnums;

use App\Enums\CustomFields\CfDropdownSource;
use Rebing\GraphQL\Support\EnumType;

class CfDropdownSourceEnum extends EnumType
{
    protected $attributes = [
        'name' => 'CfDropdownSourceEnum',
        'description' => 'Enum для поля cf_dropdown_source',
        'values' => [
            CfDropdownSource::TwoGIS->name => CfDropdownSource::TwoGIS->value,
            CfDropdownSource::AGIMA->name => CfDropdownSource::AGIMA->value,
            CfDropdownSource::ColdCalling->name => CfDropdownSource::ColdCalling->value,
            CfDropdownSource::DTass->name => CfDropdownSource::DTass->value,
            CfDropdownSource::FarPost->name => CfDropdownSource::FarPost->value,
            CfDropdownSource::Galera->name => CfDropdownSource::Galera->value,
            CfDropdownSource::GITEX->name => CfDropdownSource::GITEX->value,
            CfDropdownSource::Instagram->name => CfDropdownSource::Instagram->value,
            CfDropdownSource::Recommendation->name => CfDropdownSource::Recommendation->value,
            CfDropdownSource::Upselling->name => CfDropdownSource::Upselling->value,
            CfDropdownSource::Authorship->name => CfDropdownSource::Authorship->value,
            CfDropdownSource::Bastin->name => CfDropdownSource::Bastin->value,
            CfDropdownSource::Beeline->name => CfDropdownSource::Beeline->value,
            CfDropdownSource::Incoming->name => CfDropdownSource::Incoming->value,
            CfDropdownSource::Events->name => CfDropdownSource::Events->value,
            CfDropdownSource::RepeatOrder->name => CfDropdownSource::RepeatOrder->value,
            CfDropdownSource::InternetSearch->name => CfDropdownSource::InternetSearch->value,
            CfDropdownSource::RunetRating->name => CfDropdownSource::RunetRating->value,
            CfDropdownSource::MarketingSite->name => CfDropdownSource::MarketingSite->value,
        ],
    ];
}
