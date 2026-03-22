<?php

declare(strict_types=1);

namespace App\GraphQL\Common\Attributes;

use Attribute;

#[Attribute(Attribute::TARGET_PROPERTY)]
class NumericStringCast {}
