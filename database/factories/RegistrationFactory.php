<?php

namespace Database\Factories;

use App\Models\Registration;
use App\Models\User;
use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Registration>
 */
class RegistrationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->state(['role' => 'etudiant']),
            'evenement_id' => Event::factory(),
            'date_inscription' => now(),
            'statut' => 'confirmee',
        ];
    }
}
