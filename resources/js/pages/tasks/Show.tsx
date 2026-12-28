import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface Props {
    workspaceId: number;
    workspaceName: string;
    projectId: number;
    projectName: string;
    taskId: number;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    dueDate: string | null;
    createdByName: string;
    assignedToName: string | null;
    canEdit: boolean;
    canAssign: boolean;
    canUpdateStatus: boolean;
    canUpdatePriority: boolean;
    canDelete: boolean;
}

function getStatusStyle(status: string) {
    switch (status) {
        case 'todo':
            return 'bg-slate-100 text-slate-600';

        case 'in_progress':
            return 'bg-blue-50 text-blue-700';

        case 'in_review':
            return 'bg-amber-50 text-amber-700';

        case 'done':
            return 'bg-emerald-50 text-emerald-700';

        default:
            return 'bg-slate-100 text-slate-600';
    }
}

function getPriorityStyle(priority: string) {
    switch (priority) {
        case 'low':
            return 'bg-slate-100 text-slate-600';

        case 'medium':
            return 'bg-blue-50 text-blue-700';

        case 'high':
            return 'bg-orange-50 text-orange-700';

        case 'urgent':
            return 'bg-red-50 text-red-700';

        default:
            return 'bg-slate-100 text-slate-600';
    }
}

function formatLabel(value: string) {
    return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(date: string) {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export default function TaskShow({
    workspaceId,
    workspaceName,
    projectId,
    projectName,
    taskId,
    title,
    description,
    status,
    priority,
    dueDate,
    createdByName,
    assignedToName,
    canEdit,
    canAssign,
    canUpdateStatus,
    canUpdatePriority,
    canDelete,
}: Props) {
    const statusForm = useForm({
        status,
    });
    const priorityForm = useForm({
        priority,
    });
    const deleteForm = useForm({});

    const updatePriority = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        priorityForm.patch(`/workspaces/${workspaceId}/projects/${projectId}/tasks/${taskId}/priority`, {
            preserveScroll: true,
        });
    };

    const updateStatus = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        statusForm.patch(`/workspaces/${workspaceId}/projects/${projectId}/tasks/${taskId}/status`, {
            preserveScroll: true,
        });
    };
    const deleteTask = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const confirmed = window.confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`);

        if (!confirmed) return;

        deleteForm.delete(`/workspaces/${workspaceId}/projects/${projectId}/tasks/${taskId}`);
    };

    return (
        <>
            <Head title={`${title} | Worklane`} />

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
                            href={`/workspaces/${workspaceId}/projects/${projectId}/tasks`}
                            className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
                        >
                            All Tasks
                        </Link>
                    </div>
                </header>

                <section className="mx-auto max-w-5xl px-6 py-12">
                    <p className="text-sm font-semibold text-violet-600">Task Management</p>

                    <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>

                            <p className="mt-2 text-sm text-slate-500">Task details and information.</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <span className={`rounded-full px-4 py-2 text-xs font-semibold ${getStatusStyle(status)}`}>
                                {formatLabel(status)}
                            </span>

                            {canEdit && (
                                <Link
                                    href={`/workspaces/${workspaceId}/projects/${projectId}/tasks/${taskId}/edit`}
                                    className="rounded-xl bg-violet-600 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-violet-700"
                                >
                                    Edit Task
                                </Link>
                            )}
                            {canDelete && (
                                <form onSubmit={deleteTask}>
                                    <button
                                        type="submit"
                                        disabled={deleteForm.processing}
                                        className="rounded-xl bg-red-600 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {deleteForm.processing ? 'Deleting...' : 'Delete Task'}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>

                    <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-2xl font-bold text-violet-600">
                                    {title.slice(0, 1).toUpperCase()}
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold">{title}</h2>

                                    <p className="text-sm text-slate-400">Task ID: {taskId}</p>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <span
                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(status)}`}
                                >
                                    {formatLabel(status)}
                                </span>

                                <span
                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getPriorityStyle(priority)}`}
                                >
                                    {formatLabel(priority)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-8 grid gap-6 sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Task Title
                                </p>

                                <p className="mt-2 font-medium">{title}</p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Project</p>

                                <Link
                                    href={`/workspaces/${workspaceId}/projects/${projectId}`}
                                    className="mt-2 inline-block font-medium text-violet-600 hover:text-violet-700"
                                >
                                    {projectName}
                                </Link>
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

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Assigned To
                                </p>

                                <p className="mt-2 font-medium">{assignedToName || 'Unassigned'}</p>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Due Date
                                </p>

                                <p className="mt-2 font-medium">{dueDate ? formatDate(dueDate) : 'No deadline'}</p>
                            </div>

                            <div className="sm:col-span-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Description
                                </p>

                                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                                    {description || 'No description provided.'}
                                </p>
                            </div>
                        </div>

                        {canUpdateStatus && (
                            <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5">
                                <h3 className="font-semibold text-slate-800">Update Task Status</h3>

                                <p className="mt-1 text-sm text-slate-500">Update the progress of this task.</p>

                                <form onSubmit={updateStatus} className="mt-4 flex flex-col gap-3 sm:flex-row">
                                    <div className="flex-1">
                                        <select
                                            value={statusForm.data.status}
                                            onChange={(event) => statusForm.setData('status', event.target.value)}
                                            disabled={statusForm.processing}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:opacity-50"
                                        >
                                            <option value="todo">To Do</option>
                                            <option value="in_progress">In Progress</option>
                                            <option value="in_review">In Review</option>
                                            <option value="done">Done</option>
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
                        {canUpdatePriority && (
                            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                                <h3 className="font-semibold text-slate-800">Update Task Priority</h3>

                                <p className="mt-1 text-sm text-slate-500">Change the priority level of this task.</p>

                                <form onSubmit={updatePriority} className="mt-4 flex flex-col gap-3 sm:flex-row">
                                    <div className="flex-1">
                                        <select
                                            value={priorityForm.data.priority}
                                            onChange={(event) => priorityForm.setData('priority', event.target.value)}
                                            disabled={priorityForm.processing}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:opacity-50"
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                            <option value="urgent">Urgent</option>
                                        </select>

                                        {priorityForm.errors.priority && (
                                            <p className="mt-2 text-sm text-red-600">{priorityForm.errors.priority}</p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={priorityForm.processing || priorityForm.data.priority === priority}
                                        className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {priorityForm.processing ? 'Updating...' : 'Update Priority'}
                                    </button>
                                </form>
                            </div>
                        )}

                        {canAssign && (
                            <div className="mt-4 rounded-xl border border-violet-100 bg-violet-50 p-4">
                                <p className="text-sm font-semibold text-violet-800">Assignment Management</p>

                                <p className="mt-1 text-sm text-violet-700">
                                    You can change the assignee when editing this task.
                                </p>
                            </div>
                        )}

                        <div className="mt-8 border-t border-slate-100 pt-6">
                            <Link
                                href={`/workspaces/${workspaceId}/projects/${projectId}/tasks`}
                                className="text-sm font-semibold text-violet-600 transition hover:text-violet-700"
                            >
                                ← Back to Tasks
                            </Link>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
