import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface Props {
    workspaceId: number;
    workspaceName: string;
    projectId: number;
    name: string;
    slug: string;
    description: string | null;
    status: string;
}

export default function ProjectEdit({ workspaceId, workspaceName, projectId, name, slug, description, status }: Props) {
    const form = useForm({
        name,
        description: description ?? '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.put(`/workspaces/${workspaceId}/projects/${projectId}`);
    };

    return (
        <>
            <Head title={`Edit ${name} | Worklane`} />

            <main className="min-h-screen bg-slate-50 text-slate-900">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
                        <Link href="/dashboard" className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 font-bold text-white">
                                W
                            </div>

                            <span className="text-xl font-bold">Worklane</span>
                        </Link>

                        <Link
                            href={`/workspaces/${workspaceId}/projects/${projectId}`}
                            className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
                        >
                            Back to Project
                        </Link>
                    </div>
                </header>

                <section className="mx-auto max-w-3xl px-6 py-12">
                    <p className="text-sm font-semibold text-violet-600">Project Management</p>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight">Edit Project</h1>

                    <p className="mt-2 text-sm text-slate-500">Update your project information.</p>

                    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-8 rounded-xl bg-violet-50 p-4">
                            <p className="text-xs font-medium text-violet-600">Workspace</p>

                            <p className="mt-1 font-semibold">{workspaceName}</p>
                        </div>

                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">
                                    Project Name
                                </label>

                                <input
                                    id="name"
                                    type="text"
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    maxLength={120}
                                    required
                                    disabled={form.processing}
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                                />

                                {form.errors.name && <p className="mt-2 text-sm text-red-600">{form.errors.name}</p>}
                            </div>

                            <div>
                                <label htmlFor="slug" className="mb-2 block text-sm font-semibold text-slate-700">
                                    Project Slug
                                </label>

                                <input
                                    id="slug"
                                    type="text"
                                    value={slug}
                                    disabled
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                                />

                                <p className="mt-2 text-xs text-slate-400">Project slug cannot be changed.</p>
                            </div>

                            <div>
                                <label
                                    htmlFor="description"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Description
                                </label>

                                <textarea
                                    id="description"
                                    value={form.data.description}
                                    onChange={(event) => form.setData('description', event.target.value)}
                                    rows={5}
                                    maxLength={2000}
                                    disabled={form.processing}
                                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                                />

                                {form.errors.description && (
                                    <p className="mt-2 text-sm text-red-600">{form.errors.description}</p>
                                )}
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Current Status
                                </p>

                                <p className="mt-2 text-sm font-semibold capitalize">{status.replaceAll('_', ' ')}</p>

                                <p className="mt-1 text-xs text-slate-500">Project status is managed separately.</p>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                                <Link
                                    href={`/workspaces/${workspaceId}/projects/${projectId}`}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    Cancel
                                </Link>

                                <button
                                    type="submit"
                                    disabled={form.processing || !form.data.name.trim()}
                                    className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {form.processing ? 'Saving Changes...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </section>
            </main>
        </>
    );
}
