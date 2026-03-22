<?php

declare(strict_types=1);

namespace App\GraphQL\Folders\UpdateFolder;

use App\GraphQL\Common\BaseDTO;

class UpdateFolderDTO extends BaseDTO
{
    public ?string $name = null;
    public ?bool $is_archived = null;
}
