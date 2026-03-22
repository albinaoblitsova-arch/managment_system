<?php

declare(strict_types=1);

namespace App\GraphQL\Common;

use App\GraphQL\Common\Attributes\NumericStringCast;
use InvalidArgumentException;
use ReflectionProperty;

abstract class BaseDTO
{
    protected array $populatedFields = [];

    public function __construct(array $data = [])
    {
        $this->fill($data);
    }

    public function populate(array $data): void
    {
        $this->fill($data);
    }

    public function toArray(): array
    {
        $result = [];

        foreach ($this->populatedFields as $field) {
            $result[$field] = $this->{$field};
        }

        return $result;
    }

    private function fill(array $data): void
    {
        if (array_key_exists('populatedFields', $data)) {
            throw new InvalidArgumentException('The "populatedFields" key is not allowed in the input data.');
        }

        foreach ($data as $key => $value) {
            if (property_exists($this, $key)) {
                $this->{$key} = $this->castValueIfNeeded($key, $value);
                $this->populatedFields[] = $key;
            }
        }
    }

    private function castValueIfNeeded(string $propertyName, mixed $value): mixed
    {
        $reflection = new ReflectionProperty($this, $propertyName);
        $attributes = $reflection->getAttributes(NumericStringCast::class);
        if ($attributes !== []) {
            return ($value === '' || $value === null) ? null : (int)$value;
        }
        return $value;
    }
}
