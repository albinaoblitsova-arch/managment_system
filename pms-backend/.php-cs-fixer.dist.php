<?php

declare(strict_types=1);

use Feip\PhpCsFixer\Builders\LaravelConfigBuilder;

return (new LaravelConfigBuilder(__DIR__, __DIR__ . '/storage/tools/cache/.php-cs-fixer.cache'))->build();

