<?php

namespace Database\Factories;

use App\Models\Event;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Event>
 */
class EventFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $start = now()->addDays(fake()->numberBetween(1, 30));

        return [
            'title' => fake()->sentence(3),
            'description' => fake()->paragraph(),
            'date_debut' => $start,
            'date_fin' => (clone $start)->addHours(3),
            'location' => fake()->city(),
            'capacite_max' => fake()->numberBetween(20, 200),
            'prix' => fake()->randomFloat(2, 0, 500),
            'status' => 'a_venir',
            'created_by' => User::factory()->state(['role' => 'admin']),
        ];
    }
}
