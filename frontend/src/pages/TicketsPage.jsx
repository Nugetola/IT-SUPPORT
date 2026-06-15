import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    AppWindow,
    ChevronDown,
    Database,
    Laptop,
    Network,
    Search,
    Send,
    Ticket,
    UploadCloud,
    UserCheck,
    Wrench
} from 'lucide-react';
import toast from 'react-hot-toast';
import ticketService from '../services/ticketService';
import metaService from '../services/metaService';
import useAuth from '../hooks/useAuth';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

const ISSUE_GROUPS = [
    {
        key: 'hw',
        className: 'hw',
        title: 'Hardware',
        subtitle: 'Devices & peripherals',
        routeKey: 'hw',
        cardIcon: Laptop,
        bannerIcon: Wrench,
        issues: [
            'Desktop Computer',
            'Laptop',
            'Printer',
            'Scanner',
            'Monitor',
            'Keyboard',
            'Mouse',
            'UPS / Power Supply',
            'Telephone',
            'Server Hardware'
        ]
    },
    {
        key: 'net',
        className: 'net',
        title: 'Network & connectivity',
        subtitle: 'Internet, VPN, firewall',
        routeKey: 'hw',
        cardIcon: Network,
        bannerIcon: Network,
        issues: [
            'Internet Connection',
            'WiFi Connection',
            'VPN Access',
            'Network Drive',
            'LAN Connection',
            'Router Failure',
            'Switch Failure',
            'Firewall Issue'
        ]
    },
    {
        key: 'sw',
        className: 'sw',
        title: 'Software & OS',
        subtitle: 'Apps, installs, patches',
        routeKey: 'sw',
        cardIcon: AppWindow,
        bannerIcon: AppWindow,
        issues: [
            'Windows Issue',
            'Linux Issue',
            'macOS Issue',
            'Software Installation',
            'Software Upgrade',
            'Application Error',
            'Email Configuration',
            'Antivirus Issue',
            'License Activation'
        ]
    },
    {
        key: 'sys',
        className: 'sys',
        title: 'System & policy',
        subtitle: 'DB, endorsement, policy',
        routeKey: 'sw',
        cardIcon: Database,
        bannerIcon: Database,
        issues: [
            'Endorsement processing issues',
            'Policy creation / configuration',
            'Database errors or access issues',
            'System integration failures',
            'Backend / API failures',
            'Reporting & data export issues'
        ]
    }
];

const ISSUE_CATEGORY_LOOKUP = {
    hw: {
        default: 'Hardware Issue',
        'printer': 'Printer Issues'
    },
    net: {
        default: 'Network Issue',
        'vpn access': 'VPN Issues'
    },
    sw: {
        default: 'Software Issue',
        'email configuration': 'Email Support'
    },
    sys: {
        default: 'System Access',
        'endorsement processing issues': 'System Access',
        'policy creation / configuration': 'Software Issue',
        'database errors or access issues': 'Software Issue',
        'system integration failures': 'Software Issue',
        'backend / api failures': 'Software Issue',
        'reporting & data export issues': 'Software Issue'
    }
};

const ROUTING_META = {
    hw: {
        label: 'Hardware & Networking',
        className: 'hw',
        subtext: 'Routed to the Hardware & Networking team.'
    },
    sw: {
        label: 'Software & System',
        className: 'sw',
        subtext: 'Routed to the Software & System team.'
    }
};

const PRIORITY_OPTIONS = [
    { label: 'Low', value: 'low', dotClass: 'd-low' },
    { label: 'Medium', value: 'medium', dotClass: 'd-med' },
    { label: 'High', value: 'high', dotClass: 'd-high' },
    { label: 'Critical', value: 'critical', dotClass: 'd-crit' }
];

const createDefaultForm = (departmentId = '') => ({
    title: '',
    description: '',
    categoryId: '',
    departmentId: departmentId ? String(departmentId) : '',
    priority: 'low',
    issueType: '',
    issueGroup: '',
    files: []
});

const normalizeName = (value) => (value || '').trim().toLowerCase();

const getCategoryIdForSelection = (categories, issueGroup, issueType) => {
    const categoryLookup = new Map(
        categories.map((category) => [normalizeName(category.name), category.id])
    );

    const issue = normalizeName(issueType);
    const groupLookup = ISSUE_CATEGORY_LOOKUP[issueGroup] || {};
    const candidates = [groupLookup[issue], groupLookup.default, 'other'].filter(Boolean);

    const matchedCategory = candidates.find((candidate) => categoryLookup.has(candidate));
    return matchedCategory ? categoryLookup.get(matchedCategory) : '';
};

const TicketsPage = () => {
    const { user } = useAuth();
    const fileInputRef = useRef(null);
    const [meta, setMeta] = useState({ categories: [], departments: [], agents: [] });
    const [tickets, setTickets] = useState([]);
    const [pagination, setPagination] = useState({});
    const [filters, setFilters] = useState({ q: '', status: '', priority: '', page: 1, limit: 10 });
    const [form, setForm] = useState(createDefaultForm());
    const [expandedCategory, setExpandedCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try {
            const [metaResponse, ticketResponse] = await Promise.all([
                metaService.getMeta(),
                ticketService.getAllTickets(filters)
            ]);

            const metaData = metaResponse.data || { categories: [], departments: [], agents: [] };
            setMeta(metaData);
            setTickets(ticketResponse.data);
            setPagination(ticketResponse.pagination || {});
            setForm((current) => current.departmentId
                ? current
                : {
                    ...current,
                    departmentId: user?.departmentId ? String(user.departmentId) : ''
                });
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

    const handleToggleCategory = (categoryKey) => {
        setExpandedCategory((current) => current === categoryKey ? null : categoryKey);
    };

    const handleIssueSelect = (group, issue) => {
        setExpandedCategory(null);
        setForm((current) => ({
            ...current,
            issueGroup: group.key,
            issueType: issue,
            title: issue
        }));
    };

    const handlePrioritySelect = (priorityValue) => {
        setForm((current) => ({
            ...current,
            priority: priorityValue
        }));
    };

    const updateFiles = (files) => {
        const nextFiles = Array.from(files || []).slice(0, 5);
        setForm((current) => ({
            ...current,
            files: nextFiles
        }));
    };

    const handleDropFiles = (event) => {
        event.preventDefault();
        updateFiles(event.dataTransfer.files);
    };

    const handleCreateTicket = async (event) => {
        event.preventDefault();

        if (!form.issueGroup || !form.issueType) {
            toast.error('Select a category and issue type first');
            return;
        }

        const categoryId = getCategoryIdForSelection(meta.categories, form.issueGroup, form.issueType);
        if (!categoryId) {
            toast.error('No matching backend category is configured for this issue');
            return;
        }

        setCreating(true);
        try {
            await ticketService.createTicket({
                title: form.title,
                description: form.description,
                categoryId,
                departmentId: form.departmentId,
                priority: form.priority === 'critical' ? 'urgent' : form.priority,
                issueType: form.issueType,
                issueGroup: form.issueGroup,
                files: form.files
            });

            toast.success('Ticket created successfully');
            setForm(createDefaultForm(user?.departmentId));
            setExpandedCategory(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            await loadData();
        } catch (error) {
            toast.error(error.response?.data?.error?.message || error.response?.data?.message || 'Unable to create ticket');
        } finally {
            setCreating(false);
        }
    };

    const handleCancel = () => {
        setForm(createDefaultForm(user?.departmentId));
        setExpandedCategory(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    if (loading) {
        return <Loader label="Loading tickets..." />;
    }

    const requesterName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
    const selectedGroup = ISSUE_GROUPS.find((group) => group.key === form.issueGroup) || null;
    const routingInfo = selectedGroup ? ROUTING_META[selectedGroup.routeKey] : null;
    const BannerIcon = selectedGroup?.bannerIcon || Ticket;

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

            <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                {user?.role === 'customer' && (
                    <form onSubmit={handleCreateTicket} className="ticketing-wrap">
                        <h2 className="sr-only">IT support ticket creation form with per-category issue dropdowns and automatic agent routing</h2>

                        <div className="ticketing-page-hd">
                            <h2>
                                <Ticket size={20} />
                                New support ticket
                            </h2>
                            <p>Select a category, then choose your specific issue. We&apos;ll route it to the right team automatically.</p>
                        </div>

                        <div className="ticketing-form-card">
                            <div className="ticketing-form-sec">
                                <div className="ticketing-sec-lbl">Requester info</div>
                                <div className="ticketing-two-col">
                                    <div className="ticketing-field">
                                        <label htmlFor="requester-name">Full name <span className="ticketing-req">*</span></label>
                                        <input id="requester-name" type="text" value={requesterName} readOnly />
                                    </div>
                                    <div className="ticketing-field">
                                        <label htmlFor="requester-department">Department <span className="ticketing-req">*</span></label>
                                        <select
                                            id="requester-department"
                                            value={form.departmentId}
                                            onChange={(event) => setForm((current) => ({ ...current, departmentId: event.target.value }))}
                                            required
                                        >
                                            <option value="">Select department</option>
                                            {meta.departments.map((department) => (
                                                <option key={department.id} value={department.id}>{department.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="ticketing-field">
                                    <label htmlFor="requester-email">Email address <span className="ticketing-req">*</span></label>
                                    <input id="requester-email" type="text" value={user?.email || ''} readOnly />
                                </div>
                            </div>

                            <div className="ticketing-form-sec">
                                <div className="ticketing-sec-lbl">Issue category &amp; type <span className="ticketing-req">*</span></div>
                                <p className="ticketing-helper-text">Click a category to expand it, then select your specific issue.</p>

                                <div className="ticketing-cat-grid">
                                    {ISSUE_GROUPS.map((group) => {
                                        const CardIcon = group.cardIcon;
                                        const isExpanded = expandedCategory === group.key;

                                        return (
                                            <div
                                                key={group.key}
                                                className={`ticketing-cat-card ${group.className} ${isExpanded ? 'active' : ''}`}
                                            >
                                                <button
                                                    type="button"
                                                    className="ticketing-cat-header"
                                                    onClick={() => handleToggleCategory(group.key)}
                                                >
                                                    <div className="ticketing-cat-ico">
                                                        <CardIcon size={18} />
                                                    </div>
                                                    <div className="ticketing-cat-info">
                                                        <div className="ticketing-cat-name">{group.title}</div>
                                                        <div className="ticketing-cat-sub">{group.subtitle}</div>
                                                    </div>
                                                    <ChevronDown size={16} className="ticketing-cat-chevron" />
                                                </button>

                                                {isExpanded && (
                                                    <div className="ticketing-cat-drop">
                                                        <div className="ticketing-issue-list">
                                                            {group.issues.map((issue) => {
                                                                const selected = form.issueType === issue;

                                                                return (
                                                                    <button
                                                                        key={issue}
                                                                        type="button"
                                                                        className={`ticketing-issue-item ${selected ? 'selected' : ''}`}
                                                                        onClick={() => handleIssueSelect(group, issue)}
                                                                    >
                                                                        <span className={`ticketing-issue-dot ${group.className}`} />
                                                                        <span className="ticketing-issue-lbl">{issue}</span>
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {routingInfo && (
                                    <div className={`ticketing-routing-banner show ${routingInfo.className}`}>
                                        <BannerIcon size={20} className="ticketing-rb-icon" />
                                        <div className="ticketing-rb-body">
                                            <div className="ticketing-rb-title">Assigned to: {routingInfo.label} team</div>
                                            <div className="ticketing-rb-sub">{routingInfo.subtext}</div>
                                        </div>
                                        <div className={`ticketing-agent-pill ${routingInfo.className}`}>
                                            <UserCheck size={13} />
                                            {routingInfo.label}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="ticketing-form-sec">
                                <div className="ticketing-sec-lbl">Ticket details</div>
                                <div className="ticketing-field">
                                    <label htmlFor="ticket-title">Title / summary <span className="ticketing-req">*</span></label>
                                    <input
                                        id="ticket-title"
                                        type="text"
                                        value={form.title}
                                        onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                                        placeholder="Auto-filled when you select an issue, or type your own"
                                        required
                                    />
                                </div>
                                <div className="ticketing-field">
                                    <label htmlFor="ticket-description">Full description</label>
                                    <textarea
                                        id="ticket-description"
                                        rows="4"
                                        value={form.description}
                                        onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                                        placeholder="What happened, when it started, what you've already tried..."
                                        required
                                    />
                                </div>
                                <div className="ticketing-field">
                                    <label>Priority</label>
                                    <div className="ticketing-prio-row">
                                        {PRIORITY_OPTIONS.map((option) => (
                                            <button
                                                key={option.value}
                                                type="button"
                                                className={`ticketing-prio-btn ${form.priority === option.value ? 'active' : ''}`}
                                                onClick={() => handlePrioritySelect(option.value)}
                                            >
                                                <span className={`ticketing-dot ${option.dotClass}`} />
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="ticketing-form-sec">
                                <div className="ticketing-sec-lbl">Attachments</div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    multiple
                                    accept=".png,.jpg,.jpeg,.pdf,.txt,.doc,.docx,.xls,.xlsx,.zip"
                                    className="hidden"
                                    onChange={(event) => updateFiles(event.target.files)}
                                />
                                <button
                                    type="button"
                                    className="ticketing-attach-zone"
                                    onClick={() => fileInputRef.current?.click()}
                                    onDragOver={(event) => event.preventDefault()}
                                    onDrop={handleDropFiles}
                                >
                                    <UploadCloud size={22} />
                                    <span>Click or drag files here — screenshots, logs, error messages</span>
                                    <span className="ticketing-attach-hint">PNG, JPG, PDF, TXT up to 10 MB</span>
                                </button>

                                {form.files.length > 0 && (
                                    <div className="ticketing-file-list">
                                        {form.files.map((file) => (
                                            <div key={`${file.name}-${file.size}`} className="ticketing-file-chip">
                                                {file.name}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="ticketing-form-footer">
                                <button type="button" className="ticketing-btn-cancel" onClick={handleCancel}>
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating || !form.issueGroup || !form.issueType}
                                    className="ticketing-btn-submit"
                                >
                                    <Send size={16} />
                                    {creating ? 'Submitting...' : 'Submit ticket'}
                                </button>
                            </div>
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
