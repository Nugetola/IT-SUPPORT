import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import ticketService from '../services/ticketService';
import metaService from '../services/metaService';
import useAuth from '../hooks/useAuth';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

const defaultForm = {
    title: '',
    description: '',
    categoryId: '',
    departmentId: '',
    priority: 'medium'
};

const TicketsPage = () => {
    const { user } = useAuth();
    const [meta, setMeta] = useState({ categories: [], departments: [], agents: [] });
    const [tickets, setTickets] = useState([]);
    const [pagination, setPagination] = useState({});
    const [filters, setFilters] = useState({ q: '', status: '', priority: '', page: 1, limit: 10 });
    const [form, setForm] = useState(defaultForm);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try {
            const [metaResponse, ticketResponse] = await Promise.all([
                metaService.getMeta(),
                ticketService.getAllTickets(filters)
            ]);
            setMeta(metaResponse.data);
            setTickets(ticketResponse.data);
            setPagination(ticketResponse.pagination || {});
        } catch (error) {
            toast.error('Unable to load tickets');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [filters.page, filters.status, filters.priority]);

    const handleSearch = async (event) => {
        event.preventDefault();
        await loadData();
    };

    const handleCreateTicket = async (event) => {
        event.preventDefault();
        setCreating(true);
        try {
            await ticketService.createTicket(form);
            toast.success('Ticket created successfully');
            setForm(defaultForm);
            await loadData();
        } catch (error) {
            toast.error(error.response?.data?.error?.message || 'Unable to create ticket');
        } finally {
            setCreating(false);
        }
    };

    if (loading) {
        return <Loader label="Loading tickets..." />;
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">Ticket Workspace</p>
                    <h1 className="mt-3 text-3xl font-semibold text-slate-900">
                        {user?.role === 'customer' ? 'Track your support requests' : 'Manage the support queue'}
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">Search, filter, and move quickly from overview to live conversation.</p>
                </div>

                <form onSubmit={handleSearch} className="flex w-full max-w-xl items-center gap-3 rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
                    <Search size={18} className="text-slate-400" />
                    <input
                        className="w-full bg-transparent text-sm outline-none"
                        placeholder="Search by ticket number, title, or description"
                        value={filters.q}
                        onChange={(event) => setFilters((current) => ({ ...current, q: event.target.value }))}
                    />
                    <button className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white">Search</button>
                </form>
            </div>

            <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                {user?.role === 'customer' && (
                    <form onSubmit={handleCreateTicket} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="mb-5 flex items-center gap-3">
                            <PlusCircle className="text-teal-700" />
                            <div>
                                <h2 className="text-xl font-semibold text-slate-900">Create a support ticket</h2>
                                <p className="text-sm text-slate-500">Describe the issue clearly so the right team can pick it up fast.</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <input className="input" placeholder="Ticket title" value={form.title} onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))} required />
                            <textarea className="input min-h-[140px]" placeholder="Describe the issue, impact, and any troubleshooting already tried" value={form.description} onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))} required />
                            <div className="grid gap-4 md:grid-cols-2">
                                <select className="input" value={form.categoryId} onChange={(e) => setForm((current) => ({ ...current, categoryId: e.target.value }))} required>
                                    <option value="">Choose category</option>
                                    {meta.categories.map((category) => (
                                        <option key={category.id} value={category.id}>{category.name}</option>
                                    ))}
                                </select>
                                <select className="input" value={form.departmentId} onChange={(e) => setForm((current) => ({ ...current, departmentId: e.target.value }))}>
                                    <option value="">Choose department</option>
                                    {meta.departments.map((department) => (
                                        <option key={department.id} value={department.id}>{department.name}</option>
                                    ))}
                                </select>
                            </div>
                            <select className="input" value={form.priority} onChange={(e) => setForm((current) => ({ ...current, priority: e.target.value }))}>
                                <option value="low">Low priority</option>
                                <option value="medium">Medium priority</option>
                                <option value="high">High priority</option>
                                <option value="urgent">Urgent priority</option>
                            </select>
                            <button disabled={creating} className="w-full rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60">
                                {creating ? 'Creating ticket...' : 'Submit ticket'}
                            </button>
                        </div>
                    </form>
                )}

                <div className="space-y-4 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap gap-3">
                        <select className="input max-w-[180px]" value={filters.status} onChange={(e) => setFilters((current) => ({ ...current, status: e.target.value, page: 1 }))}>
                            <option value="">All statuses</option>
                            <option value="open">Open</option>
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                        </select>
                        <select className="input max-w-[180px]" value={filters.priority} onChange={(e) => setFilters((current) => ({ ...current, priority: e.target.value, page: 1 }))}>
                            <option value="">All priorities</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                        </select>
                    </div>

                    <div className="space-y-3">
                        {tickets.map((ticket) => (
                            <Link
                                key={ticket.id}
                                to={`/tickets/${ticket.id}`}
                                className="block rounded-3xl border border-slate-200 p-5 transition hover:border-teal-300 hover:bg-teal-50/30"
                            >
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{ticket.ticket_number}</p>
                                        <h3 className="mt-2 text-lg font-semibold text-slate-900">{ticket.title}</h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {ticket.category} {ticket.customer_name ? `• ${ticket.customer_name}` : ''}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <StatusBadge status={ticket.status} />
                                        <PriorityBadge priority={ticket.priority} />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    <div className="flex items-center justify-between text-sm text-slate-500">
                        <span>
                            Page {pagination.page || 1} of {pagination.pages || 1}
                        </span>
                        <div className="flex gap-2">
                            <button
                                disabled={(pagination.page || 1) <= 1}
                                onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))}
                                className="rounded-2xl border border-slate-200 px-4 py-2 disabled:opacity-50"
                            >
                                Previous
                            </button>
                            <button
                                disabled={(pagination.page || 1) >= (pagination.pages || 1)}
                                onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}
                                className="rounded-2xl border border-slate-200 px-4 py-2 disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TicketsPage;
