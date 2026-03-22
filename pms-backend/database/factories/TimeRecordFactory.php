<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Task;
use App\Models\TimeRecord;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TimeRecordFactory extends Factory
{
    protected $model = TimeRecord::class;

    public function definition(): array
    {
        $createdAt = $this->faker->dateTimeThisYear();
        return [
            'user_id' => User::factory(),
            'task_id' => Task::factory(),
            'weeek_id' => $this->faker->unique()->randomNumber(9),
            'everhour_id' => $this->faker->unique()->randomNumber(9),
            'time_in_seconds' => $this->faker->numberBetween(60, 28800), // 1 minute to 8 hours
            'date' => $this->faker->date(),
            'created_at' => $createdAt,
            'updated_at' => $createdAt,
        ];
    }
}
