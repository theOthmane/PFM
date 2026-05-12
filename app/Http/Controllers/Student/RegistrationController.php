<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Registration;
use App\Services\RegistrationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RegistrationController extends Controller
{
    public function __construct(private RegistrationService $registrationService)
    {
    }

    public function index(Request $request): Response
    {
        $registrations = Registration::query()
            ->where('user_id', $request->user()->id)
            ->with('event')
            ->orderByDesc('date_inscription')
            ->get();

        return Inertia::render('Student/Registrations', [
            'registrations' => $registrations,
        ]);
    }

    public function store(Request $request, Event $event): RedirectResponse
    {
        $registration = $this->registrationService->register($request->user(), $event);

        $message = $registration->statut === 'confirmee'
            ? 'Inscription confirmee.'
            : 'Inscription placee en liste d\'attente.';

        return back()->with('success', $message);
    }

    public function destroy(Request $request, Registration $registration): RedirectResponse
    {
        if ($registration->user_id !== $request->user()->id) {
            abort(403, 'Vous ne pouvez pas annuler cette inscription.');
        }

        $this->registrationService->cancel($registration);

        return back()->with('success', 'Inscription annulee.');
    }
}
