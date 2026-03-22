<?php

declare(strict_types=1);

namespace App\GraphQL\Projects\CreateProject;

use App\GraphQL\Common\Attributes\NumericStringCast;
use App\GraphQL\Common\BaseDTO;
use InvalidArgumentException;

class CreateProjectDTO extends BaseDTO
{
    #[NumericStringCast]
    public ?int $folder_id = null;

    #[NumericStringCast]
    public ?int $space_id = null;

    public string $name;
    public bool $is_archived;
    public bool $is_private;

    public function __construct(array $data = [])
    {
        parent::__construct($data);

        if (($this->folder_id && $this->space_id) || (!$this->folder_id && !$this->space_id)) {
            throw new InvalidArgumentException('Должно быть заполнено только одно из полей: folder_id или space_id');
        }
    }
}
