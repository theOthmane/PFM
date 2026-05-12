import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

const formatDate = (value) =>
    new Date(value).toLocaleString('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });

const statusClass = (status) => {
    if (status === 'confirmee') {
        return 'bg-emerald-100 text-emerald-700';
    }

    if (status === 'liste_attente') {
        return 'bg-amber-100 text-amber-700';
    }

    return 'bg-gray-100 text-gray-700';
};

export default function Registrations({ event, registrations }) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Inscriptions - {event.title}
                    </h2>
                    <div className="flex gap-2">
                        <a
                            href={route('admin.events.registrations.export', event.id)}
                            className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500"
                        >
                            Export CSV
                        </a>
                        <Link
                            href={route('admin.events.index')}
                            className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-gray-400"
                        >
                            Retour
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Inscriptions evenement" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-lg bg-white shadow">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    <th className="px-6 py-3">Etudiant</th>
                                    <th className="px-6 py-3">Email</th>
                                    <th className="px-6 py-3">Date inscription</th>
                                    <th className="px-6 py-3">Statut</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {registrations.map((registration) => (
                                    <tr key={registration.id}>
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            {registration.user.name}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {registration.user.email}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">
                                            {formatDate(registration.date_inscription)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(registration.statut)}`}
                                            >
                                                {registration.statut}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {!registrations.length && (
                                    <tr>
                                        <td
                                            className="px-6 py-6 text-center text-gray-500"
                                            colSpan="4"
                                        >
                                            Aucune inscription pour cet evenement.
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
