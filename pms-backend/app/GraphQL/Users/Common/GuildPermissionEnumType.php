<?php

declare(strict_types=1);

namespace App\GraphQL\Users\Common;

use App\Enums\GuildPermissionType;
use Rebing\GraphQL\Support\EnumType;

class GuildPermissionEnumType extends EnumType
{
    protected $attributes = [
        'name' => 'GuildPermissionEnum',
        'description' => 'A enumeration for permission guild',
        'values' => [
            GuildPermissionType::LOG_TIME_IN_DISTANT_PAST_FOR_ALL->name => GuildPermissionType::LOG_TIME_IN_DISTANT_PAST_FOR_ALL->value,
            GuildPermissionType::LOG_TIME_IN_PRESENT_FOR_ALL->name => GuildPermissionType::LOG_TIME_IN_PRESENT_FOR_ALL->value,
            GuildPermissionType::LOG_TIME_IN_DISTANT_PAST_FOR_SELF->name => GuildPermissionType::LOG_TIME_IN_DISTANT_PAST_FOR_SELF->value,
        ],
    ];
}
