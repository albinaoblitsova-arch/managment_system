<?php

declare(strict_types=1);

use Feip\PhpCsFixer\Builders\LaravelConfigBuilder;

$builder = new LaravelConfigBuilder(__DIR__, null);
return $builder->build();
