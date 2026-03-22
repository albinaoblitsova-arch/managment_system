<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces\CreateSpace;

use App\GraphQL\Common\BaseDTO;

class CreateSpaceDTO extends BaseDTO
{
    public string $name;
    public bool $is_private;
    public bool $is_archived;
}
