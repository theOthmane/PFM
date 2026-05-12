<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Registration;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $totalEvents = Event::query()->count();
        $upcomingEvents = Event::query()->where('status', 'a_venir')->count();
        $totalRegistrations = Registration::query()->count();
        $confirmedRegistrations = Registration::query()->where('statut', 'confirmee')->count();
        $waitlistRegistrations = Registration::query()->where('statut', 'liste_attente')->count();

        $eventChart = Event::query()
            ->withCount('registrations')
            ->orderBy('date_debut')
            ->get(['id', 'title', 'date_debut']);

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalEvents' => $totalEvents,
                'upcomingEvents' => $upcomingEvents,
                'totalRegistrations' => $totalRegistrations,
                'confirmedRegistrations' => $confirmedRegistrations,
                'waitlistRegistrations' => $waitlistRegistrations,
            ],
            'eventChart' => $eventChart,
        ]);
    }
}
