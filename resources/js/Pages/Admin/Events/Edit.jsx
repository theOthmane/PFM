import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import EventForm from '@/Pages/Admin/Events/EventForm';
import { Head, useForm } from '@inertiajs/react';

const formatDateTimeLocal = (value) => {
    if (!value) {
        return '';
    }

    const date = new Date(value);
    const timezoneOffset = date.getTimezoneOffset() * 60 * 1000;

    return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
};

export default function Edit({ event }) {
    const { data, setData, put, processing, errors } = useForm({
        title: event.title ?? '',
        description: event.description ?? '',
        date_debut: formatDateTimeLocal(event.date_debut),
        date_fin: formatDateTimeLocal(event.date_fin),
        location: event.location ?? '',
        capacite_max: event.capacite_max ?? 1,
        prix: event.prix ?? 0,
        status: event.status ?? 'a_venir',
    });

    const submit = (e) => {
        e.preventDefault();

        put(route('admin.events.update', event.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold text-gray-800">
                    Modifier l&apos;evenement
                </h2>
            }
        >
            <Head title="Modifier evenement" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <div className="rounded-lg bg-white p-6 shadow">
                        <EventForm
                            data={data}
                            setData={setData}
                            errors={errors}
                            processing={processing}
                            submitLabel="Enregistrer"
                            onSubmit={submit}
                            cancelHref={route('admin.events.index')}
                        />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
