<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Registration;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Symfony\Component\HttpFoundation\Response;

class EventRegistrationController extends Controller
{
    public function index(Event $event): InertiaResponse
    {
        $registrations = Registration::query()
            ->where('evenement_id', $event->id)
            ->with('user')
            ->orderBy('date_inscription')
            ->get();

        return Inertia::render('Admin/Events/Registrations', [
            'event' => $event,
            'registrations' => $registrations,
        ]);
    }

    public function export(Request $request, Event $event): Response
    {
        if ($request->header('X-Inertia')) {
            return Inertia::location(route('admin.events.registrations.export', $event));
        }

        $registrations = Registration::query()
            ->where('evenement_id', $event->id)
            ->with('user')
            ->orderBy('date_inscription')
            ->get();

        $fileName = sprintf('inscriptions-event-%s.csv', $event->id);

        return response()->streamDownload(function () use ($registrations): void {
            $handle = fopen('php://output', 'w');

            fputcsv($handle, ['student name', 'email', 'status', 'registered_at']);

            foreach ($registrations as $registration) {
                fputcsv($handle, [
                    $registration->user->name,
                    $registration->user->email,
                    $registration->statut,
                    $registration->date_inscription->toDateTimeString(),
                ]);
            }

            fclose($handle);
        }, $fileName, [
            'Content-Type' => 'text/csv',
        ]);
    }
}
