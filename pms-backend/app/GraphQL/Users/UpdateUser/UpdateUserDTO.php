<?php

declare(strict_types=1);

namespace App\GraphQL\Users\UpdateUser;

use App\GraphQL\Common\BaseDTO;

class UpdateUserDTO extends BaseDTO
{
    public ?string $name = null;
    public ?string $email = null;
}
