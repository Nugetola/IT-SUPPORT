import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Menu, LogOut, User } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import NotificationMenu from './NotificationMenu';
import { disconnectSocket } from '../services/socket';

const Navbar = ({ toggleSidebar }) => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleLogout = async () => {
        disconnectSocket();
        await logout();
        window.location.href = '/login';
    };

    const handleBack = () => {
        if (window.history.length > 1) {
            navigate(-1);
        } else {
            navigate('/dashboard');
        }
    };

    return (
        <nav className="border-b border-white/60 bg-[#fffdf7]/90 shadow-sm backdrop-blur">
            <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleBack}
                        className="rounded-2xl p-2 hover:bg-slate-100"
                        title="Go back"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <button
                        onClick={toggleSidebar}
                        className="rounded-2xl p-2 hover:bg-slate-100 md:hidden"
                    >
                        <Menu size={24} />
                    </button>
                    <Link to="/" className="text-2xl font-semibold text-slate-950">
                        SupportHub
                    </Link>
                </div>

                <div className="flex items-center gap-4">
                    <NotificationMenu />

                    <div className="relative">
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 hover:bg-slate-50"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white">
                                {user?.firstName?.[0]}
                            </div>
                            <span className="hidden text-sm font-medium sm:block">
                                {user?.firstName || user?.name}
                            </span>
                        </button>

                        {dropdownOpen && (
                            <div className="absolute right-0 z-20 mt-3 w-52 rounded-3xl border border-slate-200 bg-white p-2 shadow-xl">
                                <Link
                                    to="/profile"
                                    className="flex items-center gap-2 rounded-2xl px-4 py-3 hover:bg-slate-100"
                                >
                                    <User size={16} />
                                    Profile
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-2 rounded-2xl px-4 py-3 text-left hover:bg-slate-100"
                                >
                                    <LogOut size={16} />
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
