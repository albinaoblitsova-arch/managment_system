<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Folder;
use App\Models\Space;
use Illuminate\Database\Eloquent\Factories\Factory;

class FolderFactory extends Factory
{
    protected $model = Folder::class;

    public function definition()
    {
        return [
            'clickup_id' => $this->faker->unique()->uuid,
            'name' => $this->faker->words(3, true),
            'space_id' => Space::factory(),
            'is_archived' => $this->faker->boolean,
            'lists_synchronized_at' => $this->faker->dateTimeThisYear,
        ];
    }
}
