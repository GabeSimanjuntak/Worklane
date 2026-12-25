import { useState, type FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';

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
    members: Member[];
    canManageMembers: boolean;
}

export default function Members({ workspaceId, workspaceName, members, canManageMembers }: Props) {
    const form = useForm({
        email: '',
    });

    const [updatingMemberId, setUpdatingMemberId] = useState<number | null>(null);
    const [removingMemberId, setRemovingMemberId] = useState<number | null>(null);

    const addMember = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post(`/workspaces/${workspaceId}/members`, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    const updateMemberRole = (memberId: number, role: string) => {
        setUpdatingMemberId(memberId);

        router.patch(
            `/workspaces/${workspaceId}/members/${memberId}/role`,
            { role },
            {
                preserveScroll: true,
                onFinish: () => setUpdatingMemberId(null),
            },
        );
    };

    const removeMember = (member: Member) => {
        const confirmed = window.confirm(`Are you sure you want to remove ${member.name} from this workspace?`);

        if (!confirmed) {
            return;
        }

        setRemovingMemberId(member.id);

        router.delete(`/workspaces/${workspaceId}/members/${member.id}`, {
            preserveScroll: true,
            onFinish: () => setRemovingMemberId(null),
        });
    };

    return (
        <>
            <Head title={`Members | ${workspaceName} | Worklane`} />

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
                    <div>
                        <p className="text-sm font-semibold text-violet-600">Workspace Management</p>

                        <h1 className="mt-2 text-3xl font-bold tracking-tight">Workspace Members</h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Manage the people who have access to {workspaceName}.
                        </p>
                    </div>

                    {canManageMembers && (
                        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div>
                                <h2 className="text-lg font-bold">Add New Member</h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Add an existing Worklane user using their registered email address.
                                </p>
                            </div>

                            <form onSubmit={addMember} className="mt-5 flex flex-col gap-3 sm:flex-row">
                                <div className="flex-1">
                                    <input
                                        type="email"
                                        value={form.data.email}
                                        onChange={(event) => form.setData('email', event.target.value)}
                                        placeholder="Enter member email address"
                                        required
                                        disabled={form.processing}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50"
                                    />

                                    {form.errors.email && (
                                        <p className="mt-2 text-sm text-red-600">{form.errors.email}</p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={form.processing || !form.data.email.trim()}
                                    className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {form.processing ? 'Adding...' : '+ Add Member'}
                                </button>
                            </form>
                        </section>
                    )}

                    <section className="mt-10">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="font-semibold">All Members</h2>

                                <p className="mt-1 text-sm text-slate-500">People who belong to this workspace.</p>
                            </div>

                            <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                                {members.length} Members
                            </span>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            {members.length === 0 ? (
                                <div className="px-6 py-16 text-center">
                                    <h3 className="text-lg font-semibold">No members found</h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        There are currently no members in this workspace.
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {members.map((member) => {
                                        const isOwner = member.join.role === 'owner';
                                        const isUpdating = updatingMemberId === member.id;
                                        const isRemoving = removingMemberId === member.id;

                                        return (
                                            <div
                                                key={member.id}
                                                className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-50 text-lg font-bold text-violet-600">
                                                        {member.name.slice(0, 1).toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <h3 className="font-semibold">{member.name}</h3>

                                                        <p className="mt-1 text-sm text-slate-500">{member.email}</p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-3">
                                                    {isOwner ? (
                                                        <span className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold capitalize text-violet-700">
                                                            Owner
                                                        </span>
                                                    ) : canManageMembers ? (
                                                        <>
                                                            <select
                                                                value={member.join.role}
                                                                onChange={(event) =>
                                                                    updateMemberRole(member.id, event.target.value)
                                                                }
                                                                disabled={isUpdating || isRemoving}
                                                                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none transition focus:border-violet-500 disabled:opacity-50"
                                                            >
                                                                <option value="member">Member</option>

                                                                <option value="owner">Owner</option>
                                                            </select>

                                                            <button
                                                                type="button"
                                                                onClick={() => removeMember(member)}
                                                                disabled={isUpdating || isRemoving}
                                                                className="rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                {isRemoving ? 'Removing...' : 'Remove'}
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold capitalize text-slate-600">
                                                            {member.join.role}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </section>
                </section>
            </main>
        </>
    );
}
