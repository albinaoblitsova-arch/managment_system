<?php

declare(strict_types=1);

namespace App\GraphQL\Comments\UpdateComment;

use App\GraphQL\Common\BaseDTO;

class UpdateCommentDTO extends BaseDTO
{
    public ?string $text = null;
}
