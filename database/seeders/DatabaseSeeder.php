<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@bde.ma'],
            [
                'name' => 'Admin BDE',
                'password' => Hash::make('password'),
                'role' => 'admin',
            ],
        );

        $defaultStudent = User::query()->updateOrCreate(
            ['email' => 'etudiant@bde.ma'],
            [
                'name' => 'Etudiant Demo',
                'password' => Hash::make('password'),
                'role' => 'etudiant',
            ],
        );

        $studentA = User::query()->updateOrCreate(
            ['email' => 'etudiant.a@bde.ma'],
            [
                'name' => 'Etudiant A',
                'password' => Hash::make('password'),
                'role' => 'etudiant',
            ],
        );

        $studentB = User::query()->updateOrCreate(
            ['email' => 'etudiant.b@bde.ma'],
            [
                'name' => 'Etudiant B',
                'password' => Hash::make('password'),
                'role' => 'etudiant',
            ],
        );

        $studentC = User::query()->updateOrCreate(
            ['email' => 'etudiant.c@bde.ma'],
            [
                'name' => 'Etudiant C',
                'password' => Hash::make('password'),
                'role' => 'etudiant',
            ],
        );

        $demoNight = Event::query()->updateOrCreate(
            ['title' => 'Demo Night'],
            [
                'description' => 'Soiree de demonstration pour tester les regles RG1/RG2/RG3.',
                'date_debut' => now()->addDays(5)->setTime(19, 0),
                'date_fin' => now()->addDays(5)->setTime(23, 0),
                'location' => 'Campus BDE - Salle Polyvalente',
                'capacite_max' => 2,
                'prix' => 50,
                'status' => 'a_venir',
                'created_by' => $admin->id,
            ],
        );

        Event::query()->updateOrCreate(
            ['title' => 'Old Memories Gala'],
            [
                'description' => 'Evenement passe pour verifier le verrouillage RG4.',
                'date_debut' => now()->subDays(10)->setTime(18, 0),
                'date_fin' => now()->subDays(10)->setTime(22, 0),
                'location' => 'Amphi Historique',
                'capacite_max' => 100,
                'prix' => 30,
                'status' => 'passe',
                'created_by' => $admin->id,
            ],
        );

        Event::query()->updateOrCreate(
            ['title' => 'Hackathon Weekend'],
            [
                'description' => 'Hackathon etudiant sur 2 jours avec mentorat et pitch final.',
                'date_debut' => now()->addDays(12)->setTime(9, 0),
                'date_fin' => now()->addDays(13)->setTime(18, 0),
                'location' => 'Lab Innovation',
                'capacite_max' => 80,
                'prix' => 0,
                'status' => 'a_venir',
                'created_by' => $admin->id,
            ],
        );

        Event::query()->updateOrCreate(
            ['title' => 'Forum Clubs & Associations'],
            [
                'description' => 'Journee de decouverte des clubs pour les nouveaux etudiants.',
                'date_debut' => now()->addDays(20)->setTime(10, 0),
                'date_fin' => now()->addDays(20)->setTime(17, 0),
                'location' => 'Place Centrale du Campus',
                'capacite_max' => 250,
                'prix' => 0,
                'status' => 'a_venir',
                'created_by' => $admin->id,
            ],
        );

        Registration::query()->updateOrCreate(
            ['user_id' => $studentA->id, 'evenement_id' => $demoNight->id],
            ['date_inscription' => now()->subHours(3), 'statut' => 'confirmee'],
        );

        Registration::query()->updateOrCreate(
            ['user_id' => $studentB->id, 'evenement_id' => $demoNight->id],
            ['date_inscription' => now()->subHours(2), 'statut' => 'confirmee'],
        );

        Registration::query()->updateOrCreate(
            ['user_id' => $studentC->id, 'evenement_id' => $demoNight->id],
            ['date_inscription' => now()->subHour(), 'statut' => 'liste_attente'],
        );

        Registration::query()->updateOrCreate(
            ['user_id' => $defaultStudent->id, 'evenement_id' => $demoNight->id],
            ['date_inscription' => now(), 'statut' => 'annulee'],
        );
    }
}
