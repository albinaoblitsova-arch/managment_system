<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Space;
use Illuminate\Database\Eloquent\Factories\Factory;

class SpaceFactory extends Factory
{
    protected $model = Space::class;

    public function definition()
    {
        return [
            'clickup_id' => $this->faker->unique()->uuid,
            'name' => $this->faker->words(3, true),
            'is_private' => $this->faker->boolean,
            'is_archived' => $this->faker->boolean,
            'folders_synchronized_at' => $this->faker->dateTimeThisYear,
            'lists_synchronized_at' => $this->faker->dateTimeThisYear,
        ];
    }
}
