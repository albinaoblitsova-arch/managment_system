<?php

declare(strict_types=1);

namespace App\GraphQL\Projects\UpdateProject;

use App\GraphQL\Common\BaseDTO;

class UpdateProjectDTO extends BaseDTO
{
    public ?string $name = null;
    public ?string $description = null;
    public ?bool $is_archived = null;
    public ?bool $is_private = null;
}
