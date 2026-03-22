<?php

declare(strict_types=1);

namespace App\GraphQL\Folders\CreateFolder;

use App\GraphQL\Common\Attributes\NumericStringCast;
use App\GraphQL\Common\BaseDTO;

class CreateFolderDTO extends BaseDTO
{
    #[NumericStringCast]
    public int $space_id;

    public string $name;
    public bool $is_archived;
}
