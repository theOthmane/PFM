import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import EventForm from '@/Pages/Admin/Events/EventForm';
import { Head, useForm } from '@inertiajs/react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        description: '',
        date_debut: '',
        date_fin: '',
        location: '',
        capacite_max: 1,
        prix: 0,
        status: 'a_venir',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('admin.events.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold text-gray-800">
                    Creer un evenement
                </h2>
            }
        >
            <Head title="Creer un evenement" />

            <div className="py-8">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <div className="rounded-lg bg-white p-6 shadow">
                        <EventForm
                            data={data}
                            setData={setData}
                            errors={errors}
                            processing={processing}
                            submitLabel="Creer"
                            onSubmit={submit}
                            cancelHref={route('admin.events.index')}
                        />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
