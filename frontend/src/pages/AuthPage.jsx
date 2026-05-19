import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import authService from '../services/authService';

const modeConfig = {
    '/login': {
        title: 'Support portal access',
        subtitle: 'Sign in to manage tickets, replies, and notifications.',
        action: 'Sign in'
    },
    '/register': {
        title: 'Create your support account',
        subtitle: 'Open tickets, upload evidence, and track resolution in one place.',
        action: 'Create account'
    },
    '/forgot-password': {
        title: 'Reset your password',
        subtitle: 'We will email a secure reset link if the account exists.',
        action: 'Send reset link'
    },
    '/reset-password': {
        title: 'Choose a new password',
        subtitle: 'Create a fresh password to regain access to the support portal.',
        action: 'Update password'
    }
};

const AuthPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { login, register } = useAuth();
    const mode = modeConfig[location.pathname];

    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [submitting, setSubmitting] = useState(false);

    const isLogin = location.pathname === '/login';
    const isRegister = location.pathname === '/register';
    const isForgot = location.pathname === '/forgot-password';
    const isReset = location.pathname === '/reset-password';
    const resetToken = useMemo(() => searchParams.get('token') || '', [searchParams]);

    const updateField = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);

        try {
            if (isLogin) {
                await login(form.email, form.password);
                toast.success('Welcome back');
                navigate('/dashboard');
            } else if (isRegister) {
                await register(form);
                toast.success('Account created');
                navigate('/dashboard');
            } else if (isForgot) {
                const response = await authService.forgotPassword(form.email);
                toast.success(response.message);
                navigate('/login');
            } else if (isReset) {
                const response = await authService.resetPassword(resetToken, form.password, form.confirmPassword);
                toast.success(response.message);
                navigate('/login');
            }
        } catch (error) {
            toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Something went wrong');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(45,212,191,0.22),_transparent_35%),linear-gradient(135deg,_#062c30_0%,_#0f172a_55%,_#1e293b_100%)] px-4 py-10 text-white">
            <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="flex flex-col justify-between rounded-[2rem] border border-white/10 bg-white/5 p-8 backdrop-blur md:p-10">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-200">Customer Support Command Center</p>
                        <h1 className="mt-6 max-w-xl text-4xl font-semibold leading-tight md:text-5xl">
                            Keep customers informed while your support team works in real time.
                        </h1>
                        <p className="mt-6 max-w-xl text-base text-slate-200">
                            Built for structured ticketing, secure collaboration, file handling, and role-based workflows across customers, agents, and admins.
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        {['Live ticket chat', 'File evidence uploads', 'Role-aware dashboards'].map((item) => (
                            <div key={item} className="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-slate-100">
                                {item}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex items-center">
                    <div className="w-full rounded-[2rem] bg-[#fffdf7] p-8 text-slate-900 shadow-2xl shadow-slate-950/20 md:p-10">
                        <div className="mb-8">
                            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">Secure Access</p>
                            <h2 className="mt-4 text-3xl font-semibold">{mode.title}</h2>
                            <p className="mt-3 text-sm text-slate-500">{mode.subtitle}</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {isRegister && (
                                <div className="grid gap-4 md:grid-cols-2">
                                    <input className="input" placeholder="First name" value={form.firstName} onChange={updateField('firstName')} required />
                                    <input className="input" placeholder="Last name" value={form.lastName} onChange={updateField('lastName')} required />
                                </div>
                            )}

                            <input
                                type="email"
                                className="input"
                                placeholder="Email address"
                                value={form.email}
                                onChange={updateField('email')}
                                required={!isReset}
                                disabled={isReset}
                            />

                            {!isForgot && (
                                <input
                                    type="password"
                                    className="input"
                                    placeholder="Password"
                                    value={form.password}
                                    onChange={updateField('password')}
                                    required
                                />
                            )}

                            {(isRegister || isReset) && (
                                <input
                                    type="password"
                                    className="input"
                                    placeholder="Confirm password"
                                    value={form.confirmPassword}
                                    onChange={updateField('confirmPassword')}
                                    required
                                />
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                            >
                                {submitting ? 'Please wait...' : mode.action}
                            </button>
                        </form>

                        <div className="mt-6 space-y-2 text-sm text-slate-500">
                            {isLogin && <Link className="text-teal-700" to="/forgot-password">Forgot password?</Link>}

                            {isRegister && <p>Already have an account? <Link className="font-semibold text-teal-700" to="/login">Sign in</Link></p>}
                            {(isForgot || isReset) && <Link className="font-semibold text-teal-700" to="/login">Back to sign in</Link>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
