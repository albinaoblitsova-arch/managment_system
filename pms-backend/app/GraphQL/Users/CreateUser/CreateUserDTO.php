<?php

declare(strict_types=1);

namespace App\GraphQL\Users\CreateUser;

use App\GraphQL\Common\BaseDTO;

class CreateUserDTO extends BaseDTO
{
    public string $name;
    public string $email;
}
