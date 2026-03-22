<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces\UpdateSpace;

use App\GraphQL\Common\BaseDTO;

class UpdateSpaceDTO extends BaseDTO
{
    public ?string $name = null;
    public ?bool $is_private = null;
    public ?bool $is_archived = null;
}
