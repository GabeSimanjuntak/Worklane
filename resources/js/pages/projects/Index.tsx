import { Head, Link } from '@inertiajs/react';

interface Project {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    status: string;
}

interface Props {
    workspaceId: number;
    workspaceName: string;
    projects: Project[];
}

function getStatusStyle(status: string) {
    switch (status.toLowerCase()) {
        case 'planning':
            return 'bg-amber-50 text-amber-700';

        case 'active':
            return 'bg-emerald-50 text-emerald-700';

        case 'completed':
            return 'bg-blue-50 text-blue-700';

        case 'on_hold':
            return 'bg-orange-50 text-orange-700';

        default:
            return 'bg-slate-100 text-slate-600';
    }
}

function formatStatus(status: string) {
    return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ProjectIndex({ workspaceId, workspaceName, projects }: Props) {
    return (
        <>
            <Head title={`Projects | ${workspaceName} | Worklane`} />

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

                <section className="mx-auto max-w-6xl px-6 py-12">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-sm font-semibold text-violet-600">Project Management</p>

                            <h1 className="mt-2 text-3xl font-bold tracking-tight">Projects</h1>

                            <p className="mt-2 text-sm text-slate-500">Manage projects inside {workspaceName}.</p>
                        </div>

                        <Link
                            href={`/workspaces/${workspaceId}/projects/create`}
                            className="rounded-xl bg-violet-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
                        >
                            + Create Project
                        </Link>
                    </div>

                    <div className="mt-10">
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="font-semibold">All Projects</h2>

                            <span className="text-sm text-slate-400">
                                {projects.length} project
                                {projects.length !== 1 ? 's' : ''}
                            </span>
                        </div>

                        {projects.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-2xl font-bold text-violet-600">
                                    P
                                </div>

                                <h3 className="mt-5 text-lg font-semibold">No projects yet</h3>

                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                    Create your first project to start organizing tasks and collaborating with your
                                    team.
                                </p>

                                <Link
                                    href={`/workspaces/${workspaceId}/projects/create`}
                                    className="mt-6 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                                >
                                    Create your first project
                                </Link>
                            </div>
                        ) : (
                            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                                {projects.map((project) => (
                                    <article
                                        key={project.id}
                                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-lg font-bold text-violet-600">
                                                {project.name.slice(0, 1).toUpperCase()}
                                            </div>

                                            <span
                                                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(project.status)}`}
                                            >
                                                {formatStatus(project.status)}
                                            </span>
                                        </div>

                                        <h3 className="mt-5 text-lg font-bold">{project.name}</h3>

                                        <p className="mt-1 text-xs text-slate-400">/{project.slug}</p>

                                        <p className="mt-4 min-h-10 text-sm leading-5 text-slate-500">
                                            {project.description || 'No description provided.'}
                                        </p>

                                        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                                            <span className="text-xs font-medium text-slate-400">
                                                Project #{project.id}
                                            </span>

                                            <Link
                                                href={`/workspaces/${workspaceId}/projects/${project.id}`}
                                                className="text-xs font-semibold text-violet-600 transition hover:text-violet-700"
                                            >
                                                View Details →
                                            </Link>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </>
    );
}
