import { Head, Link, router } from '@inertiajs/react';

interface Workspace {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    join: {
        role: string;
    };
}

interface Props {
    workspaces: Workspace[];
    activeWorkspaceId: number | null;
}

export default function WorkspaceIndex({ workspaces, activeWorkspaceId }: Props) {
    const switchWorkspace = (workspaceId: number) => {
        router.post('/workspaces/switch', {
            workspace_id: workspaceId,
        });
    };

    return (
        <>
            <Head title="Workspaces | Worklane" />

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
                            href="/dashboard"
                            className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
                        >
                            Back to Dashboard
                        </Link>
                    </div>
                </header>

                <section className="mx-auto max-w-6xl px-6 py-12">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-sm font-semibold text-violet-600">Workspace Management</p>

                            <h1 className="mt-2 text-3xl font-bold tracking-tight">Your Workspaces</h1>

                            <p className="mt-2 text-sm text-slate-500">
                                Manage your workspaces and collaborate with your teams.
                            </p>
                        </div>

                        <Link
                            href="/workspaces/create"
                            className="rounded-xl bg-violet-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
                        >
                            + Create Workspace
                        </Link>
                    </div>

                    <div className="mt-10">
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="font-semibold">All Workspaces</h2>

                            <span className="text-sm text-slate-400">
                                {workspaces.length} workspace
                                {workspaces.length !== 1 ? 's' : ''}
                            </span>
                        </div>

                        {workspaces.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-2xl text-violet-600">
                                    W
                                </div>

                                <h3 className="mt-5 text-lg font-semibold">No workspaces yet</h3>

                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                    Create your first workspace to start organizing projects and collaborating with your
                                    team.
                                </p>

                                <Link
                                    href="/workspaces/create"
                                    className="mt-6 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                                >
                                    Create your first workspace
                                </Link>
                            </div>
                        ) : (
                            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                                {workspaces.map((workspace) => {
                                    const isActive = workspace.id === activeWorkspaceId;

                                    return (
                                        <article
                                            key={workspace.id}
                                            className={`rounded-2xl border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
                                                isActive
                                                    ? 'border-violet-300 ring-2 ring-violet-100'
                                                    : 'border-slate-200'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-lg font-bold text-violet-600">
                                                    {workspace.name.slice(0, 1).toUpperCase()}
                                                </div>

                                                {isActive && (
                                                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                                                        Active
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="mt-5 text-lg font-bold">{workspace.name}</h3>

                                            <p className="mt-1 text-xs text-slate-400">/{workspace.slug}</p>

                                            <p className="mt-4 min-h-10 text-sm leading-5 text-slate-500">
                                                {workspace.description || 'No description provided.'}
                                            </p>

                                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium capitalize text-slate-600">
                                                    {workspace.join.role}
                                                </span>

                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        href={`/workspaces/${workspace.id}`}
                                                        className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                                                    >
                                                        View Details
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        disabled={isActive}
                                                        onClick={() => switchWorkspace(workspace.id)}
                                                        className="rounded-lg px-3 py-2 text-xs font-semibold text-violet-600 transition hover:bg-violet-50 disabled:cursor-default disabled:text-slate-400 disabled:hover:bg-transparent"
                                                    >
                                                        {isActive ? 'Currently active' : 'Switch workspace →'}
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </>
    );
}
