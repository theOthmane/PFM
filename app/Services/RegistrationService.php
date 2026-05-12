<?php

namespace App\Services;

use App\Models\Event;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RegistrationService
{
    public function register(User $user, Event $event): Registration
    {
        return DB::transaction(function () use ($user, $event): Registration {
            $event = Event::query()->whereKey($event->id)->lockForUpdate()->firstOrFail();

            $existing = Registration::query()
                ->where('user_id', $user->id)
                ->where('evenement_id', $event->id)
                ->first();

            if ($existing) {
                throw ValidationException::withMessages([
                    'registration' => 'Vous etes deja inscrit a cet evenement.',
                ]);
            }

            $confirmedCount = Registration::query()
                ->where('evenement_id', $event->id)
                ->where('statut', 'confirmee')
                ->lockForUpdate()
                ->count();

            $status = $confirmedCount < $event->capacite_max ? 'confirmee' : 'liste_attente';

            return Registration::create([
                'user_id' => $user->id,
                'evenement_id' => $event->id,
                'date_inscription' => now(),
                'statut' => $status,
            ]);
        });
    }

    public function cancel(Registration $registration): void
    {
        DB::transaction(function () use ($registration): void {
            $registration = Registration::query()->whereKey($registration->id)->lockForUpdate()->firstOrFail();

            if ($registration->statut === 'annulee') {
                throw ValidationException::withMessages([
                    'registration' => 'Cette inscription est deja annulee.',
                ]);
            }

            $wasConfirmed = $registration->statut === 'confirmee';

            $registration->update([
                'statut' => 'annulee',
            ]);

            if (! $wasConfirmed) {
                return;
            }

            $nextInLine = Registration::query()
                ->where('evenement_id', $registration->evenement_id)
                ->where('statut', 'liste_attente')
                ->orderBy('date_inscription')
                ->lockForUpdate()
                ->first();

            if ($nextInLine) {
                $nextInLine->update([
                    'statut' => 'confirmee',
                ]);
            }
        });
    }
}
