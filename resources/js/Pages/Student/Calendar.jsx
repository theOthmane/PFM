import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

const formatDate = (value) =>
    new Date(value).toLocaleString('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });

const statusBadgeClass = (status) => {
    if (status === 'confirmee') {
        return 'bg-emerald-100 text-emerald-700';
    }

    if (status === 'liste_attente') {
        return 'bg-amber-100 text-amber-700';
    }

    if (status === 'annulee') {
        return 'bg-gray-100 text-gray-700';
    }

    return 'bg-indigo-100 text-indigo-700';
};

export default function Calendar({ events }) {
    const register = (eventId) => {
        router.post(route('student.events.register', eventId));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Calendrier des evenements
                    </h2>
                    <Link
                        href={route('student.registrations.index')}
                        className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-gray-400"
                    >
                        Mon historique
                    </Link>
                </div>
            }
        >
            <Head title="Calendrier" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {events.map((event) => {
                            const alreadyRegistered = Boolean(
                                event.user_registration_status,
                            );

                            return (
                                <article
                                    key={event.id}
                                    className="rounded-lg bg-white p-6 shadow"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            {event.title}
                                        </h3>
                                        <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                                            {event.status}
                                        </span>
                                    </div>

                                    <p className="mt-3 text-sm text-gray-600">
                                        {event.description}
                                    </p>

                                    <dl className="mt-4 grid grid-cols-1 gap-2 text-sm text-gray-600 sm:grid-cols-2">
                                        <div>
                                            <dt className="font-medium text-gray-700">
                                                Debut
                                            </dt>
                                            <dd>{formatDate(event.date_debut)}</dd>
                                        </div>
                                        <div>
                                            <dt className="font-medium text-gray-700">
                                                Fin
                                            </dt>
                                            <dd>{formatDate(event.date_fin)}</dd>
                                        </div>
                                        <div>
                                            <dt className="font-medium text-gray-700">
                                                Lieu
                                            </dt>
                                            <dd>{event.location}</dd>
                                        </div>
                                        <div>
                                            <dt className="font-medium text-gray-700">
                                                Prix
                                            </dt>
                                            <dd>{event.prix} MAD</dd>
                                        </div>
                                    </dl>

                                    <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                                        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                                            Capacite: {event.capacite_max}
                                        </span>
                                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-700">
                                            Confirmees: {event.confirmed_count}
                                        </span>
                                        <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-700">
                                            Attente: {event.waitlist_count}
                                        </span>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between gap-3">
                                        {alreadyRegistered ? (
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClass(event.user_registration_status)}`}
                                            >
                                                Statut: {event.user_registration_status}
                                            </span>
                                        ) : (
                                            <span className="text-xs font-semibold text-gray-500">
                                                Places restantes:{' '}
                                                {event.remaining_spots}
                                            </span>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => register(event.id)}
                                            disabled={alreadyRegistered}
                                            className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-gray-300"
                                        >
                                            {alreadyRegistered
                                                ? 'Deja inscrit'
                                                : "S'inscrire"}
                                        </button>
                                    </div>
                                </article>
                            );
                        })}

                        {!events.length && (
                            <div className="rounded-lg bg-white p-6 text-center text-gray-500 shadow lg:col-span-2">
                                Aucun evenement a venir pour le moment.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
