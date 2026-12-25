import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface Props {
    workspaceId: number;
    name: string;
    slug: string;
    description: string | null;
}

export default function EditWorkspace({ workspaceId, name, slug, description }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name,
        description: description ?? '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(`/workspaces/${workspaceId}`);
    };

    const inputClass =
        'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10';

    return (
        <>
            <Head title={`Edit ${name} | Worklane`} />

            <main className="min-h-screen bg-slate-50">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-6">
                        <Link href="/dashboard" className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 font-bold text-white">
                                W
                            </div>
                            <span className="text-xl font-bold">Worklane</span>
                        </Link>

                        <Link
                            href={`/workspaces/${workspaceId}`}
                            className="text-sm font-medium text-slate-500 hover:text-slate-900"
                        >
                            Back to Workspace
                        </Link>
                    </div>
                </header>

                <section className="mx-auto max-w-2xl px-6 py-14">
                    <div className="mb-8">
                        <p className="text-sm font-semibold text-violet-600">Workspace Settings</p>

                        <h1 className="mt-2 text-3xl font-bold tracking-tight">Edit Workspace</h1>

                        <p className="mt-2 text-sm text-slate-500">Update your workspace information.</p>
                    </div>

                    <form
                        onSubmit={submit}
                        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                    >
                        <div>
                            <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">
                                Workspace Name
                            </label>

                            <input
                                id="name"
                                type="text"
                                value={data.name}
                                onChange={(event) => setData('name', event.target.value)}
                                className={inputClass}
                                maxLength={120}
                                required
                            />

                            {errors.name && <p className="mt-2 text-xs text-red-600">{errors.name}</p>}
                        </div>

                        <div>
                            <label htmlFor="slug" className="mb-2 block text-sm font-semibold text-slate-700">
                                Workspace URL
                            </label>

                            <input
                                id="slug"
                                type="text"
                                value={slug}
                                readOnly
                                className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-500`}
                            />

                            <p className="mt-2 text-xs text-slate-400">Workspace URL cannot currently be changed.</p>
                        </div>

                        <div>
                            <label htmlFor="description" className="mb-2 block text-sm font-semibold text-slate-700">
                                Description
                            </label>

                            <textarea
                                id="description"
                                rows={5}
                                maxLength={2000}
                                value={data.description}
                                onChange={(event) => setData('description', event.target.value)}
                                placeholder="Describe your workspace..."
                                className={inputClass}
                            />

                            {errors.description && <p className="mt-2 text-xs text-red-600">{errors.description}</p>}
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                            <Link
                                href={`/workspaces/${workspaceId}`}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
                            >
                                {processing ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </section>
            </main>
        </>
    );
}
