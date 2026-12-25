import { Head, Link, router } from '@inertiajs/react';

interface Props {
    appName: string;
}

const stats = [
    {
        label: 'Active Projects',
        value: '08',
        change: '+2 this month',
        symbol: 'P',
    },
    {
        label: 'Tasks In Progress',
        value: '24',
        change: 'Across all projects',
        symbol: 'T',
    },
    {
        label: 'Completed Tasks',
        value: '18',
        change: '+6 this week',
        symbol: 'C',
    },
    {
        label: 'Upcoming Deadlines',
        value: '05',
        change: 'Within 7 days',
        symbol: 'D',
    },
];

const projects = [
    {
        name: 'Website Redesign',
        category: 'Design',
        progress: 75,
        color: 'bg-violet-500',
        initials: 'WR',
        members: '4 members',
    },
    {
        name: 'Mobile Application',
        category: 'Development',
        progress: 48,
        color: 'bg-blue-500',
        initials: 'MA',
        members: '6 members',
    },
    {
        name: 'Marketing Campaign',
        category: 'Marketing',
        progress: 90,
        color: 'bg-emerald-500',
        initials: 'MC',
        members: '3 members',
    },
];

const tasks = [
    {
        title: 'Create homepage wireframe',
        project: 'Website Redesign',
        priority: 'High',
        status: 'In Progress',
    },
    {
        title: 'Implement authentication',
        project: 'Mobile Application',
        priority: 'Medium',
        status: 'Review',
    },
    {
        title: 'Prepare campaign materials',
        project: 'Marketing Campaign',
        priority: 'Low',
        status: 'Completed',
    },
    {
        title: 'Review responsive layouts',
        project: 'Website Redesign',
        priority: 'Medium',
        status: 'In Progress',
    },
];

function Dashboard({ appName }: Props) {
    return (
        <>
            <Head title="Dashboard | Worklane" />

            <div className="min-h-screen bg-slate-50 text-slate-900">
                <div className="flex min-h-screen">
                    {/* Sidebar */}
                    <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 text-white lg:flex">
                        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-7">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500 text-lg font-bold">
                                W
                            </div>
                            <span className="text-xl font-semibold tracking-tight">Worklane</span>
                        </div>

                        <div className="flex-1 px-4 py-7">
                            <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
                                Workspace
                            </p>

                            <nav className="space-y-1">
                                <a
                                    href="/dashboard"
                                    className="flex items-center gap-3 rounded-xl bg-violet-500 px-3 py-3 text-sm font-medium text-white"
                                >
                                    <span>▦</span>
                                    Dashboard
                                </a>

                                {/* Menu Workspaces baru */}
                                <Link
                                    href="/workspaces"
                                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
                                >
                                    <span>▣</span>
                                    Workspaces
                                </Link>

                                {['My Tasks', 'Projects', 'Calendar', 'Team'].map((item) => (
                                    <div
                                        key={item}
                                        className="flex cursor-default items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
                                    >
                                        <span className="text-base">◇</span>
                                        {item}
                                    </div>
                                ))}
                            </nav>

                            <p className="mb-4 mt-10 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
                                Preferences
                            </p>

                            <div className="space-y-1">
                                {['Settings', 'Help & Support'].map((item) => (
                                    <div
                                        key={item}
                                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400"
                                    >
                                        <span>○</span>
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="border-t border-white/10 p-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/20 text-sm font-semibold text-violet-300">
                                    GA
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Workspace Admin</p>
                                    <p className="text-xs text-slate-500">Administrator</p>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main content */}
                    <main className="min-w-0 flex-1">
                        {/* Header */}
                        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
                            <div>
                                <p className="text-sm text-slate-500">Workspace / Overview</p>
                                <h1 className="text-lg font-semibold tracking-tight">Dashboard</h1>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    className="hidden rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 sm:block"
                                    type="button"
                                >
                                    Search
                                </button>

                                <button
                                    className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600"
                                    type="button"
                                    aria-label="Notifications"
                                >
                                    ♧
                                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-violet-500" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => router.post('/logout')}
                                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
                                >
                                    Sign Out
                                </button>
                            </div>
                        </header>

                        <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">
                            {/* Welcome */}
                            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                                <div>
                                    <p className="text-sm font-medium text-violet-600">Workspace overview</p>
                                    <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                                        Welcome back!
                                    </h2>
                                    <p className="mt-2 text-sm text-slate-500">
                                        Here&apos;s what&apos;s happening with your projects today.
                                    </p>
                                </div>

                                <Link
                                    href="/workspaces/create"
                                    className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
                                >
                                    + Create Workspace
                                </Link>
                            </section>

                            {/* Statistics */}
                            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {stats.map((stat) => (
                                    <div
                                        key={stat.label}
                                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 font-semibold text-violet-600">
                                                {stat.symbol}
                                            </span>
                                        </div>

                                        <p className="mt-5 text-3xl font-bold tracking-tight">{stat.value}</p>

                                        <p className="mt-2 text-xs text-slate-400">{stat.change}</p>
                                    </div>
                                ))}
                            </section>

                            {/* Projects */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="mb-6 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-semibold">Recent Projects</h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Track progress across your projects.
                                        </p>
                                    </div>

                                    <button type="button" className="text-sm font-semibold text-violet-600">
                                        View all
                                    </button>
                                </div>

                                <div className="grid gap-4 md:grid-cols-3">
                                    {projects.map((project) => (
                                        <div key={project.name} className="rounded-xl border border-slate-200 p-4">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${project.color} bg-opacity-10 text-sm font-bold text-slate-700`}
                                                >
                                                    {project.initials}
                                                </div>

                                                <div>
                                                    <h4 className="text-sm font-semibold">{project.name}</h4>
                                                    <p className="text-xs text-slate-400">{project.category}</p>
                                                </div>
                                            </div>

                                            <div className="mt-6 flex justify-between text-xs">
                                                <span className="text-slate-500">Progress</span>
                                                <span className="font-semibold">{project.progress}%</span>
                                            </div>

                                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className={`h-full rounded-full ${project.color}`}
                                                    style={{
                                                        width: `${project.progress}%`,
                                                    }}
                                                />
                                            </div>

                                            <p className="mt-4 text-xs text-slate-400">{project.members}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Tasks */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="mb-6">
                                    <h3 className="font-semibold">Recent Tasks</h3>
                                    <p className="mt-1 text-sm text-slate-500">Keep track of your latest tasks.</p>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[650px] text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                                                <th className="pb-4 font-medium">Task</th>
                                                <th className="pb-4 font-medium">Project</th>
                                                <th className="pb-4 font-medium">Priority</th>
                                                <th className="pb-4 font-medium">Status</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {tasks.map((task) => (
                                                <tr key={task.title} className="border-b border-slate-50 last:border-0">
                                                    <td className="py-4 pr-4 font-medium">{task.title}</td>
                                                    <td className="py-4 pr-4 text-slate-500">{task.project}</td>
                                                    <td className="py-4 pr-4">
                                                        <span className="text-slate-600">{task.priority}</span>
                                                    </td>
                                                    <td className="py-4">
                                                        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                                                            {task.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>

                            <footer className="pb-3 text-center text-xs text-slate-400">
                                {appName} · Project management made simple.
                            </footer>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}

export default Dashboard;
