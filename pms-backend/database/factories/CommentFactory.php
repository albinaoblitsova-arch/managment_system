<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Comment;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class CommentFactory extends Factory
{
    protected $model = Comment::class;

    public function definition()
    {
        return [
            'clickup_id' => $this->faker->unique()->uuid,
            'task_id' => Task::factory(),
            'author_id' => User::factory(),
            'text' => $this->faker->paragraph,
            'datetime' => $this->faker->dateTimeThisYear,
        ];
    }
}
