<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Registration;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    public function index(Request $request): Response
    {
        $events = Event::query()
            ->where('status', 'a_venir')
            ->withCount([
                'registrations as confirmed_count' => fn ($query) => $query->where('statut', 'confirmee'),
                'registrations as waitlist_count' => fn ($query) => $query->where('statut', 'liste_attente'),
            ])
            ->orderBy('date_debut')
            ->get();

        $registrations = Registration::query()
            ->where('user_id', $request->user()->id)
            ->whereIn('evenement_id', $events->pluck('id'))
            ->get()
            ->keyBy('evenement_id');

        $events = $events->map(function (Event $event) use ($registrations): array {
            $registration = $registrations->get($event->id);

            return [
                'id' => $event->id,
                'title' => $event->title,
                'description' => $event->description,
                'date_debut' => $event->date_debut,
                'date_fin' => $event->date_fin,
                'location' => $event->location,
                'capacite_max' => $event->capacite_max,
                'prix' => $event->prix,
                'status' => $event->status,
                'confirmed_count' => $event->confirmed_count,
                'waitlist_count' => $event->waitlist_count,
                'remaining_spots' => max(0, $event->capacite_max - $event->confirmed_count),
                'user_registration_status' => $registration?->statut,
            ];
        });

        return Inertia::render('Student/Calendar', [
            'events' => $events,
        ]);
    }
}
