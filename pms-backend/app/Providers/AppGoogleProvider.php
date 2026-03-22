<?php

declare(strict_types=1);

namespace App\Providers;

use Laravel\Socialite\Two\GoogleProvider;

final class AppGoogleProvider extends GoogleProvider
{
    protected ?string $code;

    protected $stateless = true;

    public function setCode(?string $code): self
    {
        $this->code = $code;

        return $this;
    }

    protected function getCode(): ?string
    {
        return $this->code ?? parent::getCode();
    }
}
