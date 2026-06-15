import React, { useEffect, useState } from 'react';
import { TicketIcon, Users, FileText, TrendingUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import ticketService from '../services/ticketService';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

const Dashboard = () => {
    const { user } = useAuth();
    const [summary, setSummary] = useState(null);

    useEffect(() => {
        const loadSummary = async () => {
            try {
                const response = await ticketService.getDashboardSummary();
                setSummary(response.data);
            } catch (error) {
                toast.error('Unable to load dashboard summary');
            }
        };

        loadSummary();
    }, []);

    if (!summary) {
        return <Loader label="Loading dashboard..." />;
    }

    const stats = [
        { label: 'Visible Tickets', value: summary.stats.total_tickets, icon: TicketIcon, color: 'bg-sky-100 text-sky-700' },
        { label: 'Open Tickets', value: summary.stats.open_tickets, icon: TrendingUp, color: 'bg-amber-100 text-amber-700' },
        { label: 'In Progress', value: summary.stats.in_progress_tickets, icon: FileText, color: 'bg-indigo-100 text-indigo-700' },
        { label: 'Unread Alerts', value: summary.unreadNotifications, icon: Users, color: 'bg-emerald-100 text-emerald-700' }
    ];

    return (
        <div className="space-y-8">
            <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">One platform. Every issue. Zero downtime.</p>
                <h1 className="mt-3 text-4xl font-semibold text-slate-900">
                    Transforming IT challenges into opportunities by connecting users with the right solutions at the right time.
                </h1>
                <p className="mt-3 max-w-2xl text-sm text-slate-500">
                    A centralized IT support system designed to streamline issue tracking, accelerate resolution, and deliver exceptional user experiences through smart automation and real-time collaboration.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                                    <p className="mt-3 text-3xl font-semibold text-slate-900">{stat.value || 0}</p>
                                </div>
                                <div className={`rounded-2xl p-4 ${stat.color}`}>
                                    <Icon size={24} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="rounded-[1.75rem] border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-200 p-6">
                    <div>
                        <h2 className="text-xl font-semibold text-slate-900">Recent tickets</h2>
                        <p className="mt-1 text-sm text-slate-500">Most recently updated items in your queue.</p>
                    </div>
                    <Link to="/tickets" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
                        View all
                        <ArrowRight size={16} />
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-sm font-medium text-slate-500">Ticket</th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-slate-500">Title</th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-slate-500">Status</th>
                                <th className="px-6 py-3 text-left text-sm font-medium text-slate-500">Priority</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {summary.recentTickets.map((ticket) => (
                                <tr key={ticket.id} className="hover:bg-slate-50/80">
                                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{ticket.ticket_number}</td>
                                    <td className="px-6 py-4 text-sm text-slate-600">{ticket.title}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <StatusBadge status={ticket.status} />
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <PriorityBadge priority={ticket.priority} />
                                    </td>
                                </tr>
                            ))}
                            {summary.recentTickets.length === 0 && (
                                <tr>
                                    <td className="px-6 py-8 text-sm text-slate-500" colSpan={4}>
                                        No tickets yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
