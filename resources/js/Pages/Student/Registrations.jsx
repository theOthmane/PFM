import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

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

export default function Registrations({ registrations }) {
    const cancelRegistration = (registrationId) => {
        if (!window.confirm('Confirmer l\'annulation de cette inscription ?')) {
            return;
        }

        router.delete(route('student.registrations.cancel', registrationId));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-xl font-semibold text-gray-800">
                        Historique des inscriptions
                    </h2>
                    <Link
                        href={route('student.calendar')}
                        className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-gray-400"
                    >
                        Retour au calendrier
                    </Link>
                </div>
            }
        >
            <Head title="Mes inscriptions" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-lg bg-white shadow">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    <th className="px-6 py-3">Evenement</th>
                                    <th className="px-6 py-3">Date debut</th>
                                    <th className="px-6 py-3">Date inscription</th>
                                    <th className="px-6 py-3">Statut</th>
                                    <th className="px-6 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {registrations.map((registration) => {
                                    const canCancel =
                                        registration.statut !== 'annulee';

                                    return (
                                        <tr key={registration.id}>
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {registration.event.title}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {formatDate(
                                                    registration.event.date_debut,
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {formatDate(
                                                    registration.date_inscription,
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(registration.statut)}`}
                                                >
                                                    {registration.statut}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {canCancel ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            cancelRegistration(
                                                                registration.id,
                                                            )
                                                        }
                                                        className="rounded-md border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 transition hover:border-red-300"
                                                    >
                                                        Annuler
                                                    </button>
                                                ) : (
                                                    <span className="text-xs font-semibold text-gray-400">
                                                        --
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {!registrations.length && (
                                    <tr>
                                        <td
                                            className="px-6 py-6 text-center text-gray-500"
                                            colSpan="5"
                                        >
                                            Vous n&apos;avez aucune inscription.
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
