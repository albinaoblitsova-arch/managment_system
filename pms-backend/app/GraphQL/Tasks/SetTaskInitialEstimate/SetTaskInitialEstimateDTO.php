<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\SetTaskInitialEstimate;

use App\GraphQL\Common\BaseDTO;

class SetTaskInitialEstimateDTO extends BaseDTO
{
    public ?string $cf_number_initial_estimate = null;
}
