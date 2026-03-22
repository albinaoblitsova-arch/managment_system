<?php

declare(strict_types=1);

namespace App\GraphQL\Comments\CreateComment;

use App\GraphQL\Common\Attributes\NumericStringCast;
use App\GraphQL\Common\BaseDTO;

class CreateCommentDTO extends BaseDTO
{
    #[NumericStringCast]
    public int $task_id;

    public int $author_id;
    public string $text;
}
