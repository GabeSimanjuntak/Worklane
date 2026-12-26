import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface Props {
    workspaceId: number;
    workspaceName: string;
}

export default function ProjectCreate({ workspaceId, workspaceName }: Props) {
    const form = useForm({
        name: '',
        slug: '',
        description: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post(`/workspaces/${workspaceId}/projects`);
    };

    return (
        <>
            <Head title={`Create Project | ${workspaceName} | Worklane`} />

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
                            href={`/workspaces/${workspaceId}`}
                            className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
                        >
                            Back to Workspace
                        </Link>
                    </div>
                </header>

                <section className="mx-auto max-w-3xl px-6 py-12">
                    <div>
                        <p className="text-sm font-semibold text-violet-600">Project Management</p>

                        <h1 className="mt-2 text-3xl font-bold tracking-tight">Create New Project</h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Create a project to organize your team's work and collaborate more effectively.
                        </p>
                    </div>

                    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-8 flex items-center gap-4 rounded-xl bg-violet-50 p-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect x="3" y="3" width="18" height="18" rx="3" />
                                    <path d="M9 3v18" />
                                    <path d="M15 8h3" />
                                    <path d="M15 12h3" />
                                </svg>
                            </div>

                            <div>
                                <p className="text-xs font-medium text-violet-600">Workspace</p>

                                <h2 className="mt-1 font-semibold text-slate-900">{workspaceName}</h2>
                            </div>
                        </div>

                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">
                                    Project Name
                                    <span className="ml-1 text-red-500">*</span>
                                </label>

                                <input
                                    id="name"
                                    type="text"
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    placeholder="e.g. Website Redesign"
                                    maxLength={120}
                                    required
                                    disabled={form.processing}
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50"
                                />

                                {form.errors.name && <p className="mt-2 text-sm text-red-600">{form.errors.name}</p>}
                            </div>

                            <div>
                                <label htmlFor="slug" className="mb-2 block text-sm font-semibold text-slate-700">
                                    Project Slug
                                    <span className="ml-1 text-red-500">*</span>
                                </label>

                                <input
                                    id="slug"
                                    type="text"
                                    value={form.data.slug}
                                    onChange={(event) => form.setData('slug', event.target.value)}
                                    placeholder="e.g. website-redesign"
                                    maxLength={120}
                                    required
                                    disabled={form.processing}
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50"
                                />

                                <p className="mt-2 text-xs text-slate-400">
                                    Use lowercase letters, numbers, and hyphens. The slug must be unique within this
                                    workspace.
                                </p>

                                {form.errors.slug && <p className="mt-2 text-sm text-red-600">{form.errors.slug}</p>}
                            </div>

                            <div>
                                <label
                                    htmlFor="description"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Description
                                    <span className="ml-1 font-normal text-slate-400">(Optional)</span>
                                </label>

                                <textarea
                                    id="description"
                                    value={form.data.description}
                                    onChange={(event) => form.setData('description', event.target.value)}
                                    placeholder="Describe what this project is about..."
                                    rows={5}
                                    maxLength={2000}
                                    disabled={form.processing}
                                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50"
                                />

                                {form.errors.description && (
                                    <p className="mt-2 text-sm text-red-600">{form.errors.description}</p>
                                )}
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-amber-400" />

                                    <p className="text-sm font-semibold text-slate-700">Initial Project Status</p>
                                </div>

                                <div className="mt-3 flex items-center gap-3">
                                    <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold capitalize text-amber-700">
                                        Planning
                                    </span>

                                    <p className="text-xs text-slate-500">
                                        Every new project starts with Planning status.
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                                <Link
                                    href={`/workspaces/${workspaceId}`}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    Cancel
                                </Link>

                                <button
                                    type="submit"
                                    disabled={form.processing || !form.data.name.trim() || !form.data.slug.trim()}
                                    className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {form.processing ? 'Creating Project...' : '+ Create Project'}
                                </button>
                            </div>
                        </form>
                    </div>
                </section>
            </main>
        </>
    );
}
