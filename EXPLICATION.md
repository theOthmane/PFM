# Explication des 6 Règles Métier Implémentées

Ce document explique comment chacune des 6 règles métier (Business Rules) est implémentée dans l'application de gestion des inscriptions aux événements.

---

## RG1 — Automatic Waitlist (Affectation automatique à la liste d'attente)

### Logique
```
Si nombre_confirmations < capacité_max  → statut = "confirmee"
Sinon                                   → statut = "liste_attente"
```

### Implémentation
**Fichier:** `app/Services/RegistrationService.php` (méthode `register()`)

```php
public function register(User $user, Event $event): Registration
{
    return DB::transaction(function () use ($user, $event): Registration {
        // Verrouille l'événement pour éviter les conditions de course
        $event = Event::query()->whereKey($event->id)->lockForUpdate()->firstOrFail();

        // Compte les inscriptions confirmées
        $confirmedCount = Registration::query()
            ->where('evenement_id', $event->id)
            ->where('statut', 'confirmee')
            ->lockForUpdate()
            ->count();

        // Détermine le statut automatiquement
        $status = $confirmedCount < $event->capacite_max ? 'confirmee' : 'liste_attente';

        return Registration::create([
            'user_id' => $user->id,
            'evenement_id' => $event->id,
            'date_inscription' => now(),
            'statut' => $status,
        ]);
    });
}
```

### Détails
- Si les places disponibles le permettent, l'inscription est **confirmée immédiatement**
- Sinon, l'utilisateur est automatiquement mis en **liste d'attente**
- Aucune action manuelle de l'admin n'est requise
- L'enregistrement utilise une **transaction DB** avec verrouillage (`lockForUpdate()`) pour éviter les conditions de course

---

## RG2 — Uniqueness (Un seul enregistrement par étudiant par événement)

### Logique
```
Un étudiant ne peut s'inscrire qu'une seule fois par événement.
Toute tentative de duplication doit retourner une erreur de validation claire.
```

### Implémentation
**Fichier:** `app/Services/RegistrationService.php` (méthode `register()`)

```php
$existing = Registration::query()
    ->where('user_id', $user->id)
    ->where('evenement_id', $event->id)
    ->first();

if ($existing) {
    throw ValidationException::withMessages([
        'registration' => 'Vous etes deja inscrit a cet evenement.',
    ]);
}
```

### Détails
- Avant chaque inscription, une vérification cherche une enregistrement existant
- Si trouvé, une **`ValidationException`** est levée avec un **message d'erreur clair** en français
- L'erreur est remontée à l'utilisateur avec un message explicite
- Cela garantit l'intégrité des données et une meilleure expérience utilisateur

---

## RG3 — Cascade Promotion (Promotion automatique depuis la liste d'attente)

### Logique
```
Quand une inscription "confirmee" est annulée :
1. Annuler l'inscription
2. Chercher le premier étudiant en "liste_attente" (trié par date_inscription ASC)
3. Le promouvoir automatiquement en "confirmee"
4. Envelopper tout dans une transaction DB
```

### Implémentation
**Fichier:** `app/Services/RegistrationService.php` (méthode `cancel()`)

```php
public function cancel(Registration $registration): void
{
    DB::transaction(function () use ($registration): void {
        // Verrouille l'enregistrement
        $registration = Registration::query()
            ->whereKey($registration->id)
            ->lockForUpdate()
            ->firstOrFail();

        if ($registration->statut === 'annulee') {
            throw ValidationException::withMessages([
                'registration' => 'Cette inscription est deja annulee.',
            ]);
        }

        // Vérifie si cette inscription était confirmée
        $wasConfirmed = $registration->statut === 'confirmee';

        // Annule l'inscription
        $registration->update(['statut' => 'annulee']);

        // Si ce n'était pas une confirmée, pas besoin de promouvoir quelqu'un d'autre
        if (! $wasConfirmed) {
            return;
        }

        // Cherche le premier en liste d'attente (trié par date d'inscription)
        $nextInLine = Registration::query()
            ->where('evenement_id', $registration->evenement_id)
            ->where('statut', 'liste_attente')
            ->orderBy('date_inscription')  // ← Respecte l'ordre d'inscription
            ->lockForUpdate()
            ->first();

        // Le promeut si trouvé
        if ($nextInLine) {
            $nextInLine->update(['statut' => 'confirmee']);
        }
    });
}
```

### Détails
- **Transaction DB:** Tout est enveloppé dans `DB::transaction()` pour garantir l'atomicité
- **Verrouillage pessimiste:** `lockForUpdate()` empêche les accès concurrents
- **Ordre FIFO:** Les promotions respectent l'ordre d'inscription (`orderBy('date_inscription')`)
- **Cascade automatique:** Aucune intervention manuelle requise

---

## RG4 — Temporal Lock (Verrouillage temporel des événements passés)

### Logique
```
Un admin NE PEUT PAS éditer ou supprimer un événement dont date_fin est dans le passé.
Retourner HTTP 403 avec un message explicatif.
```

### Implémentation
**Fichier:** `app/Http/Controllers/Admin/EventController.php`

```php
public function edit(Event $event): Response
{
    $this->ensureNotPast($event);  // Vérifie avant d'afficher le formulaire
    return Inertia::render('Admin/Events/Edit', ['event' => $event]);
}

public function update(UpdateEventRequest $request, Event $event): RedirectResponse
{
    $this->ensureNotPast($event);  // Vérifie avant la mise à jour
    $event->update($request->validated());
    return redirect()->route('admin.events.index')->with('success', 'Evenement mis a jour avec succes.');
}

public function destroy(Event $event): RedirectResponse
{
    $this->ensureNotPast($event);  // Vérifie avant la suppression
    $event->delete();
    return redirect()->route('admin.events.index')->with('success', 'Evenement supprime.');
}

private function ensureNotPast(Event $event): void
{
    if ($event->date_fin->isPast()) {
        abort(403, 'Impossible de modifier un evenement passe.');
    }
}
```

### Détails
- La méthode `ensureNotPast()` est appelée dans **`edit()`**, **`update()`** et **`destroy()`**
- Utilise `$event->date_fin->isPast()` (méthode Carbon) pour vérifier la date
- Si passé, `abort(403)` retourne **HTTP 403 Forbidden** avec un message explicatif
- Empêche toute modification d'événements archivés

---

## RG5 — Public Visibility (Visibilité publique du calendrier)

### Logique
```
Le calendrier public des événements affiche UNIQUEMENT les événements avec status = "a_venir".
Les événements passés sont cachés des étudiants.
```

### Implémentation
**Fichier:** `app/Http/Controllers/Student/CalendarController.php`

```php
public function index(Request $request): Response
{
    // Filtre OBLIGATOIRE : uniquement les événements "a_venir"
    $events = Event::query()
        ->where('status', 'a_venir')  // ← Règle métier RG5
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

    // Mappe les données pour le frontend
    $events = $events->map(function (Event $event) use ($registrations): array {
        $registration = $registrations->get($event->id);
        return [
            // ... données de l'événement ...
            'confirmed_count' => $event->confirmed_count,
            'waitlist_count' => $event->waitlist_count,
            'remaining_spots' => max(0, $event->capacite_max - $event->confirmed_count),
            'user_registration_status' => $registration?->statut,
        ];
    });

    return Inertia::render('Student/Calendar', ['events' => $events]);
}
```

### Détails
- **Clause WHERE obligatoire:** `where('status', 'a_venir')` filtre au niveau de la base de données
- Les événements passés ne sont jamais retournés, même par accident
- Les étudiants ne voient que les événements futurs disponibles
- Améliore la clarté de l'interface (pas d'événements "morts" à voir)

---

## RG6 — Access Control (Contrôle d'accès aux routes admin)

### Logique
```
Toutes les routes de gestion administrative sont protégées par un middleware qui vérifie role == "admin".
Accès non autorisé → HTTP 403.
```

### Implémentation

#### A) Middleware - `app/Http/Middleware/CheckRole.php`

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    public function handle(Request $request, Closure $next, string $role = 'admin'): Response
    {
        $user = $request->user();

        // Vérifie que l'utilisateur existe ET a le rôle correct
        if (! $user || $user->role !== $role) {
            abort(403, 'Acces reserve aux administrateurs.');
        }

        return $next($request);
    }
}
```

#### B) Routes - `routes/web.php`

```php
Route::middleware('auth')->group(function () {
    // ... routes publiques ...

    // GROUPE PROTÉGÉ : routes admin uniquement
    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
        
        Route::resource('events', EventController::class)->except('show');
        
        Route::get('/events/{event}/registrations', [EventRegistrationController::class, 'index'])
            ->name('events.registrations.index');
        
        Route::get('/events/{event}/registrations/export', [EventRegistrationController::class, 'export'])
            ->name('events.registrations.export');
    });
});
```

### Détails
- **Middleware appliqué:** `Route::middleware('role:admin')`
- **Vérification:** `$user->role !== $role` compare le rôle de l'utilisateur
- **Réponse d'erreur:** `abort(403)` retourne **HTTP 403 Forbidden**
- **Portée:** S'applique à TOUS les enfants du groupe de routes
- **Ordre d'application:** 
  1. `middleware('auth')` - Vérifie que l'utilisateur est connecté
  2. `middleware('role:admin')` - Vérifie que le rôle est "admin"

---

## Architecture Globale

### Flux d'une inscription (RG1 + RG2 + RG3)

```
1. Étudiant clique "S'inscrire"
        ↓
2. RegistrationController::store() est appelé
        ↓
3. RegistrationService::register() vérifie l'unicité (RG2)
        ↓
4. Si OK, détermine le statut automatiquement (RG1)
        ↓
5. Crée l'enregistrement en transaction DB
        ↓
6. Retour au calendrier avec message de confirmation
```

### Flux d'annulation (RG3)

```
1. Étudiant annule son inscription
        ↓
2. RegistrationController::destroy() vérifie la propriété
        ↓
3. RegistrationService::cancel() annule l'inscription (transaction DB)
        ↓
4. Si c'était une confirmée, cherche le premier en liste d'attente
        ↓
5. Le promeut automatiquement en confirmée
        ↓
6. Retour au calendrier avec message de confirmation
```

### Flux d'édition d'événement (RG4 + RG6)

```
1. Admin accède /admin/events/{id}/edit
        ↓
2. Middleware 'role:admin' vérifie le rôle (RG6)
        ↓
3. Si pas admin → HTTP 403
        ↓
4. EventController::edit() appelle ensureNotPast() (RG4)
        ↓
5. Si date_fin est passée → HTTP 403
        ↓
6. Sinon, affiche le formulaire d'édition
```

---

## Résumé des Implémentations

| Règle | Implémentée dans | Mécanisme | Type |
|-------|-----------------|----------|------|
| **RG1** | `RegistrationService::register()` | Logique conditionnelle sur le compte | Logique métier |
| **RG2** | `RegistrationService::register()` | Vérification d'existence + exception | Validation |
| **RG3** | `RegistrationService::cancel()` | Transaction DB + requête ordonnée | Logique métier |
| **RG4** | `EventController::ensureNotPast()` | Vérification de date + abort(403) | Contrôle d'accès |
| **RG5** | `CalendarController::index()` | Clause WHERE au niveau DB | Requête DB |
| **RG6** | `CheckRole` middleware + routes | Middleware chain + vérification de rôle | Authentification |

---

## Points Forts de l'Implémentation

✅ **Transactions DB** : RG1 et RG3 utilisent `DB::transaction()` pour l'atomicité
✅ **Verrouillage pessimiste** : `lockForUpdate()` évite les conditions de course
✅ **Messages clairs** : Tous les messages d'erreur sont en français et explicites
✅ **Sécurité** : Middleware + vérifications dans les contrôleurs
✅ **Ordre FIFO** : La promotion respecte l'ordre d'inscription
✅ **Séparation des responsabilités** : Logique métier dans le Service
✅ **Filtrage au niveau DB** : RG5 filtre directement dans la requête (performance)

---

## Fichiers Clés à Consulter

- `app/Services/RegistrationService.php` - Cœur de la logique métier (RG1, RG2, RG3)
- `app/Http/Controllers/Admin/EventController.php` - Gestion des événements (RG4)
- `app/Http/Controllers/Student/CalendarController.php` - Calendrier public (RG5)
- `app/Http/Middleware/CheckRole.php` - Protection des routes (RG6)
- `routes/web.php` - Définition des routes protégées
