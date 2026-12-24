import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post('/register', {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const inputClass =
        'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10';

    return (
        <>
            <Head title="Create Account | Worklane" />

            <main className="flex min-h-screen bg-white">
                {/* Branding panel */}
                <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
                    <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500 text-lg font-bold">
                            W
                        </div>
                        <span className="text-xl font-semibold">Worklane</span>
                    </div>

                    <div className="relative z-10 max-w-lg">
                        <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-violet-400">
                            Work better together
                        </p>

                        <h1 className="text-5xl font-bold leading-tight tracking-tight">
                            Bring your projects and teams together.
                        </h1>

                        <p className="mt-6 max-w-md leading-7 text-slate-400">
                            Plan your work, organize your team, and keep every project moving forward with Worklane.
                        </p>
                    </div>

                    <div className="relative z-10 text-sm text-slate-500">© 2026 Worklane. All rights reserved.</div>

                    <div className="absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full border border-violet-500/20" />
                    <div className="absolute -bottom-28 -right-20 h-[350px] w-[350px] rounded-full border border-violet-500/20" />
                    <div className="absolute -bottom-16 -right-8 h-[200px] w-[200px] rounded-full bg-violet-600/20 blur-3xl" />
                </section>

                {/* Registration form */}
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
                            <p className="text-sm font-semibold text-violet-600">Get started for free</p>

                            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                                Create your account
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Fill in your details to get started with Worklane.
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-5">
                            <div>
                                <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">
                                    Full name
                                </label>

                                <input
                                    id="name"
                                    type="text"
                                    autoComplete="name"
                                    placeholder="Enter your full name"
                                    value={data.name}
                                    onChange={(event) => setData('name', event.target.value)}
                                    className={inputClass}
                                    required
                                />

                                {errors.name && <p className="mt-2 text-xs text-red-600">{errors.name}</p>}
                            </div>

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
                                    autoComplete="new-password"
                                    placeholder="Minimum 8 characters"
                                    value={data.password}
                                    onChange={(event) => setData('password', event.target.value)}
                                    className={inputClass}
                                    required
                                />

                                {errors.password && <p className="mt-2 text-xs text-red-600">{errors.password}</p>}
                            </div>

                            <div>
                                <label
                                    htmlFor="password_confirmation"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Confirm password
                                </label>

                                <input
                                    id="password_confirmation"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="Re-enter your password"
                                    value={data.password_confirmation}
                                    onChange={(event) => setData('password_confirmation', event.target.value)}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="flex w-full items-center justify-center rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Creating account...' : 'Create account'}
                            </button>
                        </form>

                        <p className="mt-8 text-center text-xs leading-6 text-slate-400">
                            By creating an account, you agree to use Worklane responsibly.
                        </p>
                    </div>
                </section>
            </main>
        </>
    );
}
