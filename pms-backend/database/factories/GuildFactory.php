<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Guild;
use Illuminate\Database\Eloquent\Factories\Factory;

class GuildFactory extends Factory
{
    protected $model = Guild::class;

    public function definition(): array
    {
        return [
            'name' => $this->faker->unique()->word() . ' Guild',
        ];
    }
}
