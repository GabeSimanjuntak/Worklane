import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function CreateWorkspace() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        slug: '',
        description: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/workspaces');
    };

    const inputClass =
        'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10';

    return (
        <>
            <Head title="Create Workspace | Worklane" />

            <main className="min-h-screen bg-slate-50">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-6">
                        <Link href="/dashboard" className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 font-bold text-white">
                                W
                            </div>
                            <span className="text-xl font-bold text-slate-900">Worklane</span>
                        </Link>

                        <Link href="/dashboard" className="text-sm font-medium text-slate-500 hover:text-slate-900">
                            Back to Dashboard
                        </Link>
                    </div>
                </header>

                <section className="mx-auto max-w-2xl px-6 py-14">
                    <div className="mb-8">
                        <p className="text-sm font-semibold text-violet-600">Workspace Management</p>

                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Create a workspace</h1>

                        <p className="mt-3 text-sm leading-6 text-slate-500">
                            Create a dedicated space to organize your projects, manage tasks, and collaborate with your
                            team.
                        </p>
                    </div>

                    <form
                        onSubmit={submit}
                        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                    >
                        <div>
                            <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">
                                Workspace name
                            </label>

                            <input
                                id="name"
                                type="text"
                                value={data.name}
                                onChange={(event) => {
                                    const name = event.target.value;
                                    setData('name', name);

                                    setData(
                                        'slug',
                                        name
                                            .toLowerCase()
                                            .trim()
                                            .replace(/[^a-z0-9]+/g, '-')
                                            .replace(/^-|-$/g, ''),
                                    );
                                }}
                                placeholder="e.g. Development Team"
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

                            <div className="flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-500/10">
                                <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-xs text-slate-500">
                                    worklane/
                                </span>

                                <input
                                    id="slug"
                                    type="text"
                                    value={data.slug}
                                    onChange={(event) =>
                                        setData(
                                            'slug',
                                            event.target.value
                                                .toLowerCase()
                                                .replace(/[^a-z0-9]+/g, '-')
                                                .replace(/^-|-$/g, ''),
                                        )
                                    }
                                    placeholder="development-team"
                                    className="min-w-0 flex-1 bg-white px-4 py-3 text-sm text-slate-900 outline-none"
                                    maxLength={120}
                                    required
                                />
                            </div>

                            <p className="mt-2 text-xs text-slate-400">A unique identifier for your workspace.</p>

                            {errors.slug && <p className="mt-2 text-xs text-red-600">{errors.slug}</p>}
                        </div>

                        <div>
                            <label htmlFor="description" className="mb-2 block text-sm font-semibold text-slate-700">
                                Description
                                <span className="ml-2 font-normal text-slate-400">Optional</span>
                            </label>

                            <textarea
                                id="description"
                                value={data.description}
                                onChange={(event) => setData('description', event.target.value)}
                                placeholder="What will this workspace be used for?"
                                rows={4}
                                className={inputClass}
                            />

                            {errors.description && <p className="mt-2 text-xs text-red-600">{errors.description}</p>}
                        </div>

                        <div className="rounded-xl bg-violet-50 p-4">
                            <p className="text-sm font-semibold text-violet-900">Workspace ownership</p>

                            <p className="mt-1 text-xs leading-5 text-violet-700">
                                You will automatically become the owner of this workspace and receive full
                                administrative access.
                            </p>
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                            <Link
                                href="/dashboard"
                                className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Creating workspace...' : 'Create Workspace'}
                            </button>
                        </div>
                    </form>
                </section>
            </main>
        </>
    );
}
