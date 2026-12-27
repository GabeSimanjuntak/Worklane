import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface Member {
    id: number;
    name: string;
    email: string;
    join: {
        role: string;
    };
}

interface Props {
    workspaceId: number;
    workspaceName: string;
    projectId: number;
    projectName: string;
    taskId: number;
    title: string;
    description: string | null;
    dueDate: string | null;
    assignedToId: number | null;
    members: Member[];
    canAssign: boolean;
}

export default function TaskEdit({
    workspaceId,
    workspaceName,
    projectId,
    projectName,
    taskId,
    title,
    description,
    dueDate,
    assignedToId,
    members,
    canAssign,
}: Props) {
    const form = useForm({
        title,
        description: description ?? '',
        assigned_to_id: assignedToId,
        due_date: dueDate ?? '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.put(`/workspaces/${workspaceId}/projects/${projectId}/tasks/${taskId}`);
    };

    const currentAssignee = members.find((member) => member.id === assignedToId);

    return (
        <>
            <Head title={`Edit Task | ${title} | Worklane`} />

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
                            href={`/workspaces/${workspaceId}/projects/${projectId}/tasks/${taskId}`}
                            className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
                        >
                            Back to Task
                        </Link>
                    </div>
                </header>

                <section className="mx-auto max-w-3xl px-6 py-12">
                    <p className="text-sm font-semibold text-violet-600">Task Management</p>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight">Edit Task</h1>

                    <p className="mt-2 text-sm text-slate-500">Update your task information.</p>

                    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-8 rounded-xl bg-violet-50 p-4">
                            <p className="text-xs font-medium text-violet-600">Workspace</p>

                            <p className="mt-1 font-semibold">{workspaceName}</p>

                            <p className="mt-3 text-xs font-medium text-violet-600">Project</p>

                            <p className="mt-1 font-semibold">{projectName}</p>
                        </div>

                        <form onSubmit={submit} className="space-y-6">
                            <div>
                                <label htmlFor="title" className="mb-2 block text-sm font-semibold text-slate-700">
                                    Task Title
                                </label>

                                <input
                                    id="title"
                                    type="text"
                                    value={form.data.title}
                                    onChange={(event) => form.setData('title', event.target.value)}
                                    maxLength={180}
                                    required
                                    disabled={form.processing}
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50"
                                />

                                {form.errors.title && <p className="mt-2 text-sm text-red-600">{form.errors.title}</p>}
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
                                    maxLength={5000}
                                    disabled={form.processing}
                                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50"
                                />

                                {form.errors.description && (
                                    <p className="mt-2 text-sm text-red-600">{form.errors.description}</p>
                                )}
                            </div>

                            {canAssign ? (
                                <div>
                                    <label
                                        htmlFor="assigned_to_id"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Assign To
                                    </label>

                                    <select
                                        id="assigned_to_id"
                                        value={form.data.assigned_to_id ?? ''}
                                        onChange={(event) =>
                                            form.setData(
                                                'assigned_to_id',
                                                event.target.value ? Number(event.target.value) : null,
                                            )
                                        }
                                        disabled={form.processing}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                                    >
                                        <option value="">Unassigned</option>

                                        {members.map((member) => (
                                            <option key={member.id} value={member.id}>
                                                {member.name}
                                            </option>
                                        ))}
                                    </select>

                                    {form.errors.assigned_to_id && (
                                        <p className="mt-2 text-sm text-red-600">{form.errors.assigned_to_id}</p>
                                    )}

                                    <p className="mt-2 text-xs text-slate-400">
                                        Only members of this project can be assigned.
                                    </p>
                                </div>
                            ) : (
                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                    <p className="text-sm font-semibold text-slate-700">Assigned To</p>

                                    <p className="mt-1 text-sm text-slate-600">
                                        {currentAssignee?.name || 'Unassigned'}
                                    </p>

                                    <p className="mt-2 text-xs text-slate-400">
                                        Assignment can only be changed by the Project Manager or Workspace Owner.
                                    </p>
                                </div>
                            )}

                            <div>
                                <label htmlFor="due_date" className="mb-2 block text-sm font-semibold text-slate-700">
                                    Due Date
                                </label>

                                <input
                                    id="due_date"
                                    type="date"
                                    value={form.data.due_date}
                                    onChange={(event) => form.setData('due_date', event.target.value)}
                                    disabled={form.processing}
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                                />

                                {form.errors.due_date && (
                                    <p className="mt-2 text-sm text-red-600">{form.errors.due_date}</p>
                                )}
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                                <Link
                                    href={`/workspaces/${workspaceId}/projects/${projectId}/tasks/${taskId}`}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    Cancel
                                </Link>

                                <button
                                    type="submit"
                                    disabled={form.processing || !form.data.title.trim()}
                                    className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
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
