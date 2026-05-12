import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ events }) {
    const handleDelete = (eventId) => {
        if (
            !window.confirm('Voulez-vous vraiment supprimer cet evenement ?')
        ) {
            return;
        }

        router.delete(route('admin.events.destroy', eventId));
    };

    const formatDate = (value) =>
        new Date(value).toLocaleString('fr-FR', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Evenements
                    </h2>
                    <Link
                        href={route('admin.events.create')}
                        className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
                    >
                        Creer un evenement
                    </Link>
                </div>
            }
        >
            <Head title="Evenements" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-lg bg-white shadow">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    <th className="px-6 py-3">Titre</th>
                                    <th className="px-6 py-3">Date</th>
                                    <th className="px-6 py-3">Capacite</th>
                                    <th className="px-6 py-3">Confirmees</th>
                                    <th className="px-6 py-3">
                                        Liste d&apos;attente
                                    </th>
                                    <th className="px-6 py-3 text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {events.map((event) => (
                                    <tr key={event.id}>
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            {event.title}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {formatDate(event.date_debut)}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {event.capacite_max}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {event.confirmed_count}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {event.waitlist_count}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex flex-wrap justify-end gap-2">
                                                <Link
                                                    href={route(
                                                        'admin.events.registrations.index',
                                                        event.id,
                                                    )}
                                                    className="rounded-md border border-gray-300 px-3 py-1 text-xs font-semibold text-gray-700 transition hover:border-gray-400"
                                                >
                                                    Inscriptions
                                                </Link>
                                                <Link
                                                    href={route(
                                                        'admin.events.edit',
                                                        event.id,
                                                    )}
                                                    className="rounded-md border border-indigo-200 px-3 py-1 text-xs font-semibold text-indigo-600 transition hover:border-indigo-300"
                                                >
                                                    Modifier
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(event.id)
                                                    }
                                                    className="rounded-md border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 transition hover:border-red-300"
                                                >
                                                    Supprimer
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {!events.length && (
                                    <tr>
                                        <td
                                            className="px-6 py-6 text-center text-gray-500"
                                            colSpan="6"
                                        >
                                            Aucun evenement disponible.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
