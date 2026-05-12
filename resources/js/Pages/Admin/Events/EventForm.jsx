import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { Link } from '@inertiajs/react';

export default function EventForm({
    data,
    setData,
    errors,
    processing,
    submitLabel,
    onSubmit,
    cancelHref,
}) {
    return (
        <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                    <InputLabel htmlFor="title" value="Titre" />
                    <TextInput
                        id="title"
                        className="mt-1 block w-full"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        required
                    />
                    <InputError message={errors.title} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="location" value="Lieu" />
                    <TextInput
                        id="location"
                        className="mt-1 block w-full"
                        value={data.location}
                        onChange={(e) => setData('location', e.target.value)}
                        required
                    />
                    <InputError message={errors.location} className="mt-2" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="date_debut"
                        value="Date de debut"
                    />
                    <TextInput
                        id="date_debut"
                        type="datetime-local"
                        className="mt-1 block w-full"
                        value={data.date_debut}
                        onChange={(e) =>
                            setData('date_debut', e.target.value)
                        }
                        required
                    />
                    <InputError
                        message={errors.date_debut}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel htmlFor="date_fin" value="Date de fin" />
                    <TextInput
                        id="date_fin"
                        type="datetime-local"
                        className="mt-1 block w-full"
                        value={data.date_fin}
                        onChange={(e) => setData('date_fin', e.target.value)}
                        required
                    />
                    <InputError message={errors.date_fin} className="mt-2" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="capacite_max"
                        value="Capacite maximale"
                    />
                    <TextInput
                        id="capacite_max"
                        type="number"
                        min="1"
                        className="mt-1 block w-full"
                        value={data.capacite_max}
                        onChange={(e) =>
                            setData('capacite_max', e.target.value)
                        }
                        required
                    />
                    <InputError
                        message={errors.capacite_max}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel htmlFor="prix" value="Prix (MAD)" />
                    <TextInput
                        id="prix"
                        type="number"
                        min="0"
                        step="0.01"
                        className="mt-1 block w-full"
                        value={data.prix}
                        onChange={(e) => setData('prix', e.target.value)}
                        required
                    />
                    <InputError message={errors.prix} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="status" value="Statut" />
                    <select
                        id="status"
                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        value={data.status}
                        onChange={(e) => setData('status', e.target.value)}
                        required
                    >
                        <option value="a_venir">A venir</option>
                        <option value="passe">Passe</option>
                    </select>
                    <InputError message={errors.status} className="mt-2" />
                </div>
            </div>

            <div>
                <InputLabel htmlFor="description" value="Description" />
                <textarea
                    id="description"
                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    rows="4"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    required
                />
                <InputError message={errors.description} className="mt-2" />
            </div>

            <div className="flex items-center gap-3">
                <PrimaryButton disabled={processing}>
                    {submitLabel}
                </PrimaryButton>
                <Link href={cancelHref}>
                    <SecondaryButton type="button">
                        Annuler
                    </SecondaryButton>
                </Link>
            </div>
        </form>
    );
}
