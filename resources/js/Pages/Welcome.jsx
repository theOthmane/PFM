import { Head, Link } from '@inertiajs/react';

export default function Welcome({ auth }) {
    const isAdmin = auth?.user?.role === 'admin';

    return (
        <>
            <Head title="BDEConnect" />
            <div className="min-h-screen bg-gray-50">
                <div className="mx-auto max-w-6xl px-6 py-12">
                    <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                        <div>
                            <p className="text-sm font-semibold text-indigo-600">
                                BDEConnect
                            </p>
                            <h1 className="mt-2 text-3xl font-semibold text-gray-900">
                                Gereer les evenements et inscriptions
                                etudiantes en toute simplicité.
                            </h1>
                            <p className="mt-4 max-w-2xl text-gray-600">
                                Une plateforme moderne pour les BDE et les
                                etudiants marocains : calendrier, inscriptions
                                et liste d&apos;attente automatique.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            {auth?.user ? (
                                <Link
                                    href={route(
                                        isAdmin
                                            ? 'admin.dashboard'
                                            : 'student.calendar',
                                    )}
                                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
                                >
                                    Acceder a l&apos;application
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-gray-400"
                                    >
                                        Connexion
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
                                    >
                                        Inscription
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Calendrier public
                            </h2>
                            <p className="mt-2 text-sm text-gray-600">
                                Consultez uniquement les evenements a venir et
                                suivez les places restantes.
                            </p>
                        </div>
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Inscription rapide
                            </h2>
                            <p className="mt-2 text-sm text-gray-600">
                                Inscription en un clic avec confirmation ou
                                liste d&apos;attente automatique.
                            </p>
                        </div>
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Pilotage BDE
                            </h2>
                            <p className="mt-2 text-sm text-gray-600">
                                Tableau de bord, export CSV et suivi des
                                inscriptions par evenement.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
