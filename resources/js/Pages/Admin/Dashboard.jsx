import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import {
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function Dashboard({ stats, eventChart }) {
    const data = {
        labels: eventChart.map((event) => event.title),
        datasets: [
            {
                label: 'Inscriptions',
                data: eventChart.map((event) => event.registrations_count),
                backgroundColor: '#6366f1',
                borderRadius: 8,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                display: false,
            },
        },
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold text-gray-800">
                    Tableau de bord
                </h2>
            }
        >
            <Head title="Tableau de bord" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <div className="rounded-lg bg-white p-4 shadow">
                            <p className="text-sm text-gray-500">
                                Evenements
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-gray-900">
                                {stats.totalEvents}
                            </p>
                        </div>
                        <div className="rounded-lg bg-white p-4 shadow">
                            <p className="text-sm text-gray-500">
                                Evenements a venir
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-gray-900">
                                {stats.upcomingEvents}
                            </p>
                        </div>
                        <div className="rounded-lg bg-white p-4 shadow">
                            <p className="text-sm text-gray-500">
                                Inscriptions totales
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-gray-900">
                                {stats.totalRegistrations}
                            </p>
                        </div>
                        <div className="rounded-lg bg-white p-4 shadow">
                            <p className="text-sm text-gray-500">Confirmees</p>
                            <p className="mt-2 text-2xl font-semibold text-gray-900">
                                {stats.confirmedRegistrations}
                            </p>
                        </div>
                        <div className="rounded-lg bg-white p-4 shadow">
                            <p className="text-sm text-gray-500">
                                Liste d&apos;attente
                            </p>
                            <p className="mt-2 text-2xl font-semibold text-gray-900">
                                {stats.waitlistRegistrations}
                            </p>
                        </div>
                    </div>

                    <div className="rounded-lg bg-white p-6 shadow">
                        <h3 className="text-lg font-semibold text-gray-900">
                            Inscriptions par evenement
                        </h3>
                        <div className="mt-6">
                            <Bar data={data} options={options} />
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
