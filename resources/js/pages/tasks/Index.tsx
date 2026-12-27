import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';

interface User {
    id: number;
    name: string;
    email: string;
}

interface Task {
    id: number;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    due_date: string | null;
    created_by: User;
    assigned_to: User | null;
}

interface Props {
    workspaceId: number;
    workspaceName: string;
    projectId: number;
    projectName: string;
    tasks: Task[];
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
    const parsedDate = new Date(`${date}T00:00:00`);

    return parsedDate.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export default function TaskIndex({ workspaceId, workspaceName, projectId, projectName, tasks }: Props) {
    const [statusFilter, setStatusFilter] = useState('all');
    const [priorityFilter, setPriorityFilter] = useState('all');

    const filteredTasks = tasks.filter((task) => {
        const matchesStatus = statusFilter === 'all' || task.status === statusFilter;

        const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;

        return matchesStatus && matchesPriority;
    });

    const completedTasks = tasks.filter((task) => task.status === 'done').length;

    return (
        <>
            <Head title={`Tasks | ${projectName} | Worklane`} />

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

                <section className="mx-auto max-w-6xl px-6 py-12">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-sm font-semibold text-violet-600">Task Management</p>

                            <h1 className="mt-2 text-3xl font-bold tracking-tight">Tasks</h1>

                            <p className="mt-2 text-sm text-slate-500">Manage tasks inside {projectName}.</p>

                            <p className="mt-1 text-xs text-slate-400">Workspace: {workspaceName}</p>
                        </div>

                        <Link
                            href={`/workspaces/${workspaceId}/projects/${projectId}/tasks/create`}
                            className="rounded-xl bg-violet-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
                        >
                            + Create Task
                        </Link>
                    </div>

                    <div className="mt-10 grid gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-sm text-slate-500">Total Tasks</p>
                            <p className="mt-2 text-2xl font-bold">{tasks.length}</p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-sm text-slate-500">In Progress</p>
                            <p className="mt-2 text-2xl font-bold text-blue-600">
                                {tasks.filter((task) => task.status === 'in_progress').length}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <p className="text-sm text-slate-500">Completed</p>
                            <p className="mt-2 text-2xl font-bold text-emerald-600">{completedTasks}</p>
                        </div>
                    </div>

                    <section className="mt-10">
                        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="font-semibold">All Tasks</h2>

                                <p className="mt-1 text-sm text-slate-500">View and filter your project tasks.</p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <select
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value)}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-violet-500"
                                >
                                    <option value="all">All Statuses</option>
                                    <option value="todo">To Do</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="in_review">In Review</option>
                                    <option value="done">Done</option>
                                </select>

                                <select
                                    value={priorityFilter}
                                    onChange={(event) => setPriorityFilter(event.target.value)}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-violet-500"
                                >
                                    <option value="all">All Priorities</option>
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="urgent">Urgent</option>
                                </select>
                            </div>
                        </div>

                        <div className="mb-4 text-xs text-slate-400">
                            Showing {filteredTasks.length} of {tasks.length} tasks
                        </div>

                        {filteredTasks.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-2xl font-bold text-violet-600">
                                    T
                                </div>

                                <h3 className="mt-5 text-lg font-semibold">
                                    {tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
                                </h3>

                                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                    {tasks.length === 0
                                        ? 'Create your first task to start organizing project work.'
                                        : 'Try changing your status or priority filters.'}
                                </p>

                                {tasks.length === 0 && (
                                    <Link
                                        href={`/workspaces/${workspaceId}/projects/${projectId}/tasks/create`}
                                        className="mt-6 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                                    >
                                        Create your first task
                                    </Link>
                                )}
                            </div>
                        ) : (
                            <div className="grid gap-4 md:grid-cols-2">
                                {filteredTasks.map((task) => (
                                    <article
                                        key={task.id}
                                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <span className="text-xs font-medium text-slate-400">Task #{task.id}</span>

                                            <div className="flex flex-wrap gap-2">
                                                <span
                                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(task.status)}`}
                                                >
                                                    {formatLabel(task.status)}
                                                </span>

                                                <span
                                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getPriorityStyle(task.priority)}`}
                                                >
                                                    {formatLabel(task.priority)}
                                                </span>
                                            </div>
                                        </div>

                                        <h3 className="mt-5 text-lg font-bold">{task.title}</h3>

                                        <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                                            {task.description || 'No description provided.'}
                                        </p>

                                        <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-xs text-slate-400">Assigned To</span>

                                                <span className="text-xs font-semibold text-slate-700">
                                                    {task.assigned_to?.name || 'Unassigned'}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-xs text-slate-400">Created By</span>

                                                <span className="text-xs font-semibold text-slate-700">
                                                    {task.created_by.name}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-xs text-slate-400">Due Date</span>

                                                <div className="mt-5 border-t border-slate-100 pt-4">
                                                    <Link
                                                        href={`/workspaces/${workspaceId}/projects/${projectId}/tasks/${task.id}`}
                                                        className="text-xs font-semibold text-violet-600 transition hover:text-violet-700"
                                                    >
                                                        View Details →
                                                    </Link>
                                                </div>

                                                <span className="text-xs font-semibold text-slate-700">
                                                    {task.due_date ? formatDate(task.due_date) : 'No deadline'}
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </section>
            </main>
        </>
    );
}
