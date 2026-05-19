import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TicketIcon, LayoutDashboard, Users, Settings, FileText } from 'lucide-react';
import useAuth from '../hooks/useAuth';

const Sidebar = ({ isOpen, closeSidebar }) => {
    const location = useLocation();
    const { user } = useAuth();

    const menuItems = [
        { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['customer', 'agent', 'admin'] },
        { label: 'My Tickets', icon: TicketIcon, path: '/tickets', roles: ['customer'] },
        { label: 'Support Queue', icon: TicketIcon, path: '/tickets', roles: ['agent', 'admin'] },
        { label: 'Users', icon: Users, path: '/users', roles: ['admin'] },
        { label: 'Reports', icon: FileText, path: '/reports', roles: ['admin'] },
        { label: 'Settings', icon: Settings, path: '/settings', roles: ['admin'] }
    ];

    const filteredItems = menuItems.filter((item) => item.roles.includes(user?.role));

    return (
        <>
            <div
                className={`fixed inset-0 z-40 bg-black/50 md:hidden ${isOpen ? 'block' : 'hidden'}`}
                onClick={closeSidebar}
            />

            <aside
                className={`fixed left-0 top-16 z-40 h-screen w-72 transform border-r border-white/10 bg-[#07171a] text-white transition-transform duration-300 md:relative md:top-0 ${
                    isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
                }`}
            >
                <div className="border-b border-white/10 px-6 py-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-200">Navigation</p>
                    <p className="mt-3 text-sm text-slate-300">Role-aware support workspace for customers, agents, and admins.</p>
                </div>

                <nav className="space-y-2 p-4">
                    {filteredItems.map((item) => {
                        const Icon = item.icon;
                        const active = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={closeSidebar}
                                className={`flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors ${
                                    active ? 'bg-teal-500 text-slate-950' : 'text-slate-300 hover:bg-white/5'
                                }`}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
};

export default Sidebar;
