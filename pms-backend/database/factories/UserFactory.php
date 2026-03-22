<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\GenderType;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\Factory;
use Ramsey\Uuid\Uuid;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        static $emailCounter = 0;

        return [
            'name' => $this->faker->name(),
            'email' => $this->faker->unique()->safeEmail() . '.' . (++$emailCounter),
            'clickup_id' => $this->faker->unique()->randomNumber(9),
            'weeek_id' => $this->faker->unique()->randomNumber(9),
            'google_token_validated_at' => Carbon::now(),
            'google_token' => 'factory_generated_token',
            'is_alien' => false,
            'google_id' => (string)$this->faker->unique()->numberBetween(100000, 900000),
            'google_token_expires_at' => Carbon::now()->addDays(30),
            'deactivated_at' => null,
            'gender' => $this->faker->boolean ? GenderType::MEN->value : GenderType::WOMEN->value,
            'is_team_lead' => false,
            'personal_access_token' => Uuid::uuid4()->toString(),
            'full_time_equivalent' => $this->faker->boolean(80) ? 1.0 : $this->faker->randomFloat(1, 0.25, 1.0),
            'is_eligible_for_vacation' => true,
            'is_production_worker' => $this->faker->boolean(80),
        ];
    }
}
