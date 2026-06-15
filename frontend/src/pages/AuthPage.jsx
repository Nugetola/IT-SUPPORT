import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Lock, Mail } from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import authService from '../services/authService';
import AuthOromiaBanner from '../components/AuthOromiaBanner';

const modeConfig = {
    '/login': {
        action: 'Sign in'
    },
    '/register': {
        title: 'Request support access',
        subtitle: 'Share your details and wait for admin approval before first sign-in.',
        action: 'Submit for approval'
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

const emptyForm = {
    fullName: '',
    email: '',
    phone: '',
    departmentId: '',
    password: '',
    confirmPassword: ''
};

const AuthPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { login, register } = useAuth();
    const mode = modeConfig[location.pathname];

    const [form, setForm] = useState(emptyForm);
    const [registrationOptions, setRegistrationOptions] = useState({ departments: [] });
    const [submitting, setSubmitting] = useState(false);
    const [loadingOptions, setLoadingOptions] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const isLogin = location.pathname === '/login';
    const isRegister = location.pathname === '/register';
    const isForgot = location.pathname === '/forgot-password';
    const isReset = location.pathname === '/reset-password';
    const isAuthEntry = isLogin || isRegister;
    const resetToken = useMemo(() => searchParams.get('token') || '', [searchParams]);

    useEffect(() => {
        if (!isAuthEntry) {
            return;
        }

        setLoadingOptions(true);
        authService.getRegistrationOptions()
            .then((data) => setRegistrationOptions(data || { departments: [] }))
            .catch(() => setRegistrationOptions({ departments: [] }))
            .finally(() => setLoadingOptions(false));
    }, [isAuthEntry]);

    const updateField = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
    };

    const handleBack = () => {
        if (window.history.length > 1) {
            navigate(-1);
        } else if (location.pathname !== '/login') {
            navigate('/login');
        }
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
                toast.success('Signup submitted. Wait for admin approval before signing in.');
                setForm(emptyForm);
                navigate('/login');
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
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(45,212,191,0.22),_transparent_35%),linear-gradient(135deg,_#18613a_0%,_#4cb847_100%)] px-4 py-10 text-white">
            <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="flex flex-col justify-between rounded-[2rem] border border-white/10 bg-white/5 p-8 backdrop-blur md:p-10">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-200">Empowering your business through seamless, intelligent, and reliable IT support — anytime, anywhere.</p>
                        <h1 className="mt-6 max-w-xl text-4xl font-semibold leading-tight md:text-5xl">
                            Your technology, our priority — fast, efficient, and human-centered IT support that keeps your organization running at full speed.
                        </h1>
                    </div>

                </div>

                <div className="flex items-center">
                    <div className="w-full rounded-[2rem] bg-[#fffdf7] p-8 text-slate-900 shadow-2xl shadow-slate-950/20 md:p-10">
                        {!isLogin && (
                            <button
                                type="button"
                                onClick={handleBack}
                                className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-100"
                                title="Go back"
                            >
                                <ArrowLeft size={16} />
                                Back
                            </button>
                        )}

                        <AuthOromiaBanner />

                        <div className="mb-8">
                            <h2 className="mt-4 text-3xl font-semibold">{mode.title}</h2>
                            <p className="mt-3 text-sm text-slate-500">{mode.subtitle}</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {isRegister && (
                                <>
                                    <input
                                        className="input"
                                        placeholder="Full name"
                                        value={form.fullName}
                                        onChange={updateField('fullName')}
                                        required
                                    />
                                    <input
                                        className="input"
                                        placeholder="Phone number"
                                        value={form.phone}
                                        onChange={updateField('phone')}
                                        required
                                    />
                                    <select
                                        className="input"
                                        value={form.departmentId}
                                        onChange={updateField('departmentId')}
                                        required
                                        disabled={loadingOptions}
                                    >
                                        <option value="">{loadingOptions ? 'Loading branches...' : 'Select branch'}</option>
                                        {registrationOptions.departments.map((department) => (
                                            <option key={department.id} value={department.id}>
                                                {department.name}
                                            </option>
                                        ))}
                                    </select>
                                    <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                                        New signups stay pending until an admin approves them.
                                    </p>
                                </>
                            )}

                            <div className="relative">
                                <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="email"
                                    className="input pl-12"
                                    placeholder="Email address"
                                    value={form.email}
                                    onChange={updateField('email')}
                                    required={!isReset}
                                    disabled={isReset}
                                />
                            </div>

                            {!isForgot && (
                                <div className="relative">
                                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        className="input pl-12 pr-12"
                                        placeholder="Password"
                                        value={form.password}
                                        onChange={updateField('password')}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                                        title={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? (
                                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                            </svg>
                                        ) : (
                                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                                                <path d="M15.171 13.576l1.474 1.474a1 1 0 001.414-1.414l-1.474-1.474M9.822 15.893a3 3 0 003.051-3.051l-3.051 3.051z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            )}

                            {(isRegister || isReset) && (
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        className="input pr-12"
                                        placeholder="Confirm password"
                                        value={form.confirmPassword}
                                        onChange={updateField('confirmPassword')}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                                        title={showConfirmPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showConfirmPassword ? (
                                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                            </svg>
                                        ) : (
                                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                                                <path d="M15.171 13.576l1.474 1.474a1 1 0 001.414-1.414l-1.474-1.474M9.822 15.893a3 3 0 003.051-3.051l-3.051 3.051z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            )}

                            {isLogin && (
                                <p className="text-center text-sm text-slate-500">
                                    <Link className="font-semibold text-teal-700" to="/forgot-password">Forgot password?</Link>
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                            >
                                {submitting ? 'Please wait...' : mode.action}
                            </button>

                            {isLogin && (
                                <p className="text-center text-sm text-slate-500">
                                    Don't have an account? <Link to="/register" className="font-semibold text-teal-700">Sign up</Link>
                                </p>
                            )}
                        </form>

                        <div className="mt-6 space-y-2 text-sm text-slate-500">
                            {isRegister && <p>Already approved? <Link className="font-semibold text-teal-700" to="/login">Sign in</Link></p>}
                            {(isForgot || isReset) && <Link className="font-semibold text-teal-700" to="/login">Back to sign in</Link>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
