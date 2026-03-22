<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProjectFactory extends Factory
{
    protected $model = Project::class;

    public function definition()
    {
        return [
            'clickup_id' => $this->faker->unique()->uuid,
            'weeek_id' => $this->faker->unique()->numberBetween(1, 1_000_000),
            'folder_id' => Folder::factory(),
            'space_id' => Space::factory(),
            'name' => $this->faker->words(3, true),
            'is_archived' => $this->faker->boolean,
            'is_private' => $this->faker->boolean,
            'members_synchronized_at' => $this->faker->dateTimeThisYear,
            'clickup_tasks_synchronized_at' => $this->faker->dateTimeThisYear,
            'weeek_tasks_downloaded_at' => $this->faker->dateTimeThisYear,
            'access_to_clickup_tasks_was_denied' => $this->faker->boolean,
            'archived_clickup_tasks_synchronized_at' => $this->faker->dateTimeThisYear,
            'description' => $this->faker->boolean ? null : $this->faker->paragraph,
        ];
    }
}
