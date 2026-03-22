<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\SetTaskEstimate;

use App\GraphQL\Common\BaseDTO;

class SetTaskEstimateDTO extends BaseDTO
{
    public ?int $estimate_in_minutes = null;
}
