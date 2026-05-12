<?php

use App\Models\Event;
use App\Models\Registration;
use App\Models\User;

test('rg1 assigns waitlist when event capacity is reached', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $studentA = User::factory()->create(['role' => 'etudiant']);
    $studentB = User::factory()->create(['role' => 'etudiant']);
    $studentC = User::factory()->create(['role' => 'etudiant']);

    $event = Event::factory()->create([
        'capacite_max' => 2,
        'created_by' => $admin->id,
    ]);

    Registration::factory()->create([
        'user_id' => $studentA->id,
        'evenement_id' => $event->id,
        'statut' => 'confirmee',
    ]);

    Registration::factory()->create([
        'user_id' => $studentB->id,
        'evenement_id' => $event->id,
        'statut' => 'confirmee',
    ]);

    $this->actingAs($studentC)
        ->post(route('student.events.register', $event))
        ->assertRedirect();

    $this->assertDatabaseHas('registrations', [
        'user_id' => $studentC->id,
        'evenement_id' => $event->id,
        'statut' => 'liste_attente',
    ]);
});

test('rg2 blocks duplicate registration for the same event', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'etudiant']);

    $event = Event::factory()->create([
        'created_by' => $admin->id,
    ]);

    Registration::factory()->create([
        'user_id' => $student->id,
        'evenement_id' => $event->id,
        'statut' => 'confirmee',
    ]);

    $response = $this->from(route('student.calendar'))
        ->actingAs($student)
        ->post(route('student.events.register', $event))
        ->assertRedirect(route('student.calendar'));

    $this->assertDatabaseCount('registrations', 1);
    $response->assertSessionHasErrors('registration');
});

test('rg3 promotes first waitlisted student when a confirmed registration is cancelled', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $studentA = User::factory()->create(['role' => 'etudiant']);
    $studentB = User::factory()->create(['role' => 'etudiant']);

    $event = Event::factory()->create([
        'capacite_max' => 1,
        'created_by' => $admin->id,
    ]);

    $confirmed = Registration::factory()->create([
        'user_id' => $studentA->id,
        'evenement_id' => $event->id,
        'date_inscription' => now()->subHour(),
        'statut' => 'confirmee',
    ]);

    $waitlisted = Registration::factory()->create([
        'user_id' => $studentB->id,
        'evenement_id' => $event->id,
        'date_inscription' => now(),
        'statut' => 'liste_attente',
    ]);

    $this->actingAs($studentA)
        ->delete(route('student.registrations.cancel', $confirmed))
        ->assertRedirect();

    expect($confirmed->fresh()->statut)->toBe('annulee');
    expect($waitlisted->fresh()->statut)->toBe('confirmee');
});
