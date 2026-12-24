import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function Login() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    const inputClass =
        'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10';

    return (
        <>
            <Head title="Login | Worklane" />

            <main className="flex min-h-screen bg-white">
                <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
                    <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500 text-lg font-bold">
                            W
                        </div>
                        <span className="text-xl font-semibold">Worklane</span>
                    </div>

                    <div className="relative z-10 max-w-lg">
                        <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-violet-400">
                            Welcome back
                        </p>

                        <h1 className="text-5xl font-bold leading-tight tracking-tight">
                            Make every project move forward.
                        </h1>

                        <p className="mt-6 max-w-md leading-7 text-slate-400">
                            Manage your projects, collaborate with your team, and keep your work organized with
                            Worklane.
                        </p>
                    </div>

                    <div className="relative z-10 text-sm text-slate-500">© 2026 Worklane. All rights reserved.</div>

                    <div className="absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full border border-violet-500/20" />
                    <div className="absolute -bottom-28 -right-20 h-[350px] w-[350px] rounded-full border border-violet-500/20" />
                    <div className="absolute -bottom-16 -right-8 h-[200px] w-[200px] rounded-full bg-violet-600/20 blur-3xl" />
                </section>

                <section className="flex flex-1 items-center justify-center px-6 py-12 sm:px-12">
                    <div className="w-full max-w-md">
                        <div className="mb-10 lg:hidden">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 font-bold text-white">
                                    W
                                </div>
                                <span className="text-xl font-bold text-slate-900">Worklane</span>
                            </div>
                        </div>

                        <div className="mb-8">
                            <p className="text-sm font-semibold text-violet-600">Welcome back</p>

                            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                                Sign in to your account
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Enter your credentials to access your workspace.
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-5">
                            <div>
                                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                                    Email address
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    value={data.email}
                                    onChange={(event) => setData('email', event.target.value)}
                                    className={inputClass}
                                    required
                                />

                                {errors.email && <p className="mt-2 text-xs text-red-600">{errors.email}</p>}
                            </div>

                            <div>
                                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                                    Password
                                </label>

                                <input
                                    id="password"
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    value={data.password}
                                    onChange={(event) => setData('password', event.target.value)}
                                    className={inputClass}
                                    required
                                />

                                {errors.password && <p className="mt-2 text-xs text-red-600">{errors.password}</p>}
                            </div>

                            <div className="flex items-center">
                                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(event) => setData('remember', event.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 accent-violet-600"
                                    />
                                    Remember me
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="flex w-full items-center justify-center rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Signing in...' : 'Sign in'}
                            </button>
                        </form>

                        <p className="mt-8 text-center text-sm text-slate-500">
                            Don&apos;t have an account?{' '}
                            <Link href="/register" className="font-semibold text-violet-600 hover:text-violet-700">
                                Create an account
                            </Link>
                        </p>
                    </div>
                </section>
            </main>
        </>
    );
}
