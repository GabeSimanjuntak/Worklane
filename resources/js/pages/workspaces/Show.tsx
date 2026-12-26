import { Head, Link } from '@inertiajs/react';

interface Props {
    workspaceId: number;
    name: string;
    slug: string;
    description: string | null;
    canEdit: boolean;
}

export default function WorkspaceShow({ workspaceId, name, slug, description, canEdit }: Props) {
    return (
        <>
            <Head title={`${name} | Worklane`} />

            <main className="min-h-screen bg-slate-50 text-slate-900">
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
                        <Link href="/dashboard" className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 font-bold text-white">
                                W
                            </div>

                            <span className="text-xl font-bold">Worklane</span>
                        </Link>

                        <Link href="/workspaces" className="text-sm font-medium text-slate-500 hover:text-slate-900">
                            All Workspaces
                        </Link>
                    </div>
                </header>

                <section className="mx-auto max-w-5xl px-6 py-12">
                    <p className="text-sm font-semibold text-violet-600">Workspace Management</p>

                    <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{name}</h1>

                            <p className="mt-2 text-sm text-slate-500">Workspace overview and information.</p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Link
                                href={`/workspaces/${workspaceId}/projects`}
                                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                                View Projects
                            </Link>

                            <Link
                                href={`/workspaces/${workspaceId}/projects/create`}
                                className="rounded-xl bg-violet-600 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-violet-700"
                            >
                                + Create Project
                            </Link>

                            <Link
                                href={`/workspaces/${workspaceId}/members`}
                                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                                View Members
                            </Link>

                            {canEdit && (
                                <Link
                                    href={`/workspaces/${workspaceId}/edit`}
                                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                                >
                                    Edit Workspace
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-2xl font-bold text-violet-600">
                                {name.slice(0, 1).toUpperCase()}
                            </div>

                            <div>
                                <h2 className="text-lg font-bold">{name}</h2>

                                <p className="text-sm text-slate-400">Workspace ID: {workspaceId}</p>
                            </div>
                        </div>

                        <div className="mt-8 grid gap-6 sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Workspace Name
                                </p>

                                <p className="mt-2 font-medium">{name}</p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Workspace Slug
                                </p>

                                <p className="mt-2 font-medium">{slug}</p>
                            </div>

                            <div className="sm:col-span-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Description
                                </p>

                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {description || 'No description provided.'}
                                </p>
                            </div>
                        </div>

                        <div className="mt-8 border-t border-slate-100 pt-6">
                            <Link
                                href="/workspaces"
                                className="text-sm font-semibold text-violet-600 hover:text-violet-700"
                            >
                                ← Back to Workspaces
                            </Link>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
