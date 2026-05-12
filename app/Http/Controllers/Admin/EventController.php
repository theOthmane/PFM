<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEventRequest;
use App\Http\Requests\UpdateEventRequest;
use App\Models\Event;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        $events = Event::query()
            ->withCount([
                'registrations as confirmed_count' => fn ($query) => $query->where('statut', 'confirmee'),
                'registrations as waitlist_count' => fn ($query) => $query->where('statut', 'liste_attente'),
            ])
            ->orderBy('date_debut')
            ->get();

        return Inertia::render('Admin/Events/Index', [
            'events' => $events,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('Admin/Events/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreEventRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['created_by'] = $request->user()->id;

        Event::create($data);

        return redirect()->route('admin.events.index')
            ->with('success', 'Evenement cree avec succes.');
    }

    /**
     * Display the specified resource.
     */
    public function edit(Event $event): Response
    {
        $this->ensureNotPast($event);

        return Inertia::render('Admin/Events/Edit', [
            'event' => $event,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateEventRequest $request, Event $event): RedirectResponse
    {
        $this->ensureNotPast($event);

        $event->update($request->validated());

        return redirect()->route('admin.events.index')
            ->with('success', 'Evenement mis a jour avec succes.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Event $event): RedirectResponse
    {
        $this->ensureNotPast($event);

        $event->delete();

        return redirect()->route('admin.events.index')
            ->with('success', 'Evenement supprime avec succes.');
    }

    private function ensureNotPast(Event $event): void
    {
        if ($event->date_fin->isPast()) {
            abort(403, 'Impossible de modifier un evenement passe.');
        }
    }
}
