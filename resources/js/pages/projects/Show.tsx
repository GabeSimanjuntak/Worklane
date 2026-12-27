import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface Props {
    workspaceId: number;
    workspaceName: string;
    projectId: number;
    name: string;
    slug: string;
    description: string | null;
    status: string;
    createdByName: string;
    canEdit: boolean;
    canCreateTask: boolean;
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

export default function ProjectShow({
    workspaceId,
    workspaceName,
    projectId,
    name,
    slug,
    description,
    status,
    createdByName,
    canEdit,
    canCreateTask,
}: Props) {
    const statusForm = useForm({
        status,
    });

    const updateStatus = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        statusForm.patch(`/workspaces/${workspaceId}/projects/${projectId}/status`, {
            preserveScroll: true,
        });
    };

    const deleteProject = () => {
        const confirmed = window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`);

        if (!confirmed) {
            return;
        }

        router.delete(`/workspaces/${workspaceId}/projects/${projectId}`);
    };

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

                        <Link
                            href={`/workspaces/${workspaceId}/projects`}
                            className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
                        >
                            All Projects
                        </Link>
                    </div>
                </header>

                <section className="mx-auto max-w-5xl px-6 py-12">
                    <p className="text-sm font-semibold text-violet-600">Project Management</p>

                    <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{name}</h1>

                            <p className="mt-2 text-sm text-slate-500">Project overview and information.</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <span
                                className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${getStatusStyle(status)}`}
                            >
                                {formatStatus(status)}
                            </span>

                            {canCreateTask && (
                                <Link
                                    href={`/workspaces/${workspaceId}/projects/${projectId}/tasks/create`}
                                    className="rounded-xl bg-violet-600 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-violet-700"
                                >
                                    + Create Task
                                </Link>
                            )}

                            {canEdit && (
                                <Link
                                    href={`/workspaces/${workspaceId}/projects/${projectId}/edit`}
                                    className="rounded-xl bg-violet-600 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-violet-700"
                                >
                                    Edit Project
                                </Link>
                            )}

                            {canEdit && (
                                <button
                                    type="button"
                                    onClick={deleteProject}
                                    className="rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                                >
                                    Delete Project
                                </button>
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

                                <p className="text-sm text-slate-400">Project ID: {projectId}</p>
                            </div>
                        </div>

                        <div className="mt-8 grid gap-6 sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Project Name
                                </p>

                                <p className="mt-2 font-medium">{name}</p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Project Slug
                                </p>

                                <p className="mt-2 font-medium">{slug}</p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Workspace
                                </p>

                                <Link
                                    href={`/workspaces/${workspaceId}`}
                                    className="mt-2 inline-block font-medium text-violet-600 hover:text-violet-700"
                                >
                                    {workspaceName}
                                </Link>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Created By
                                </p>

                                <p className="mt-2 font-medium">{createdByName}</p>
                            </div>

                            <div className="sm:col-span-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Description
                                </p>

                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    {description || 'No description provided.'}
                                </p>
                            </div>

                            <div className="sm:col-span-2">
                                <Link
                                    href={`/workspaces/${workspaceId}/projects/${projectId}/members`}
                                    className="inline-flex rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                    View Project Members
                                </Link>
                            </div>

                            <Link
                                href={`/workspaces/${workspaceId}/projects/${projectId}/tasks`}
                                className="inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                            >
                                View Tasks
                            </Link>

                            {canEdit && (
                                <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-5">
                                    <h3 className="font-semibold text-slate-800">Update Project Status</h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Change the current status of this project.
                                    </p>

                                    <form onSubmit={updateStatus} className="mt-4 flex flex-col gap-3 sm:flex-row">
                                        <div className="flex-1">
                                            <select
                                                value={statusForm.data.status}
                                                onChange={(event) => statusForm.setData('status', event.target.value)}
                                                disabled={statusForm.processing}
                                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:opacity-50"
                                            >
                                                <option value="planning">Planning</option>

                                                <option value="active">Active</option>

                                                <option value="on_hold">On Hold</option>

                                                <option value="completed">Completed</option>
                                            </select>

                                            {statusForm.errors.status && (
                                                <p className="mt-2 text-sm text-red-600">{statusForm.errors.status}</p>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={statusForm.processing || statusForm.data.status === status}
                                            className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {statusForm.processing ? 'Updating...' : 'Update Status'}
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>

                        <div className="mt-8 border-t border-slate-100 pt-6">
                            <Link
                                href={`/workspaces/${workspaceId}/projects`}
                                className="text-sm font-semibold text-violet-600 transition hover:text-violet-700"
                            >
                                ← Back to Projects
                            </Link>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
