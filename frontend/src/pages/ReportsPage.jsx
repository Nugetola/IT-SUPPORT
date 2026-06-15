import React, { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import adminService from '../services/adminService';
import ticketService from '../services/ticketService';
import Loader from '../components/Loader';

const formatLabel = (value) => {
    if (!value) {
        return 'N/A';
    }

    return value
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatDate = (value) => {
    if (!value) {
        return 'N/A';
    }

    return new Date(value).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit'
    });
};

const formatDateTime = (value) => {
    if (!value) {
        return 'N/A';
    }

    return new Date(value).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
};

const getPriorityClassName = (priority) => {
    const normalized = (priority || '').toLowerCase();

    if (normalized === 'urgent') {
        return 'text-red-700';
    }

    if (normalized === 'high') {
        return 'text-orange-600';
    }

    if (normalized === 'medium') {
        return 'text-amber-600';
    }

    if (normalized === 'low') {
        return 'text-green-700';
    }

    return 'text-slate-700';
};

const getStatusClassName = (status) => {
    const normalized = (status || '').toLowerCase();

    if (normalized === 'open') {
        return 'text-blue-700';
    }

    if (normalized === 'in_progress') {
        return 'text-violet-700';
    }

    if (normalized === 'resolved') {
        return 'text-green-700';
    }

    if (normalized === 'closed') {
        return 'text-slate-700';
    }

    if (normalized === 'pending') {
        return 'text-amber-700';
    }

    return 'text-slate-700';
};

const getIssueDescription = (ticket) => ticket.description || ticket.title || 'N/A';

const getResolutionNotes = (ticket) => ticket.resolution_notes || '-';

const buildSummaryFromTickets = (tickets) => ({
    total_tickets: tickets.length,
    open_tickets: tickets.filter((ticket) => ticket.status === 'open').length,
    in_progress_tickets: tickets.filter((ticket) => ticket.status === 'in_progress').length,
    resolved_tickets: tickets.filter((ticket) => ticket.status === 'resolved').length,
    closed_tickets: tickets.filter((ticket) => ticket.status === 'closed').length,
    urgent_tickets: tickets.filter((ticket) => ticket.priority === 'urgent').length
});

const loadAllTicketsForReport = async () => {
    const firstPage = await ticketService.getAllTickets({ page: 1, limit: 50 });
    const tickets = [...(firstPage.data || [])];
    const totalPages = firstPage.pagination?.pages || 1;

    for (let page = 2; page <= totalPages; page += 1) {
        const response = await ticketService.getAllTickets({ page, limit: 50 });
        tickets.push(...(response.data || []));
    }

    return tickets;
};

const buildFallbackReport = (tickets) => ({
    generatedAt: new Date().toISOString(),
    filters: {
        startDate: null,
        endDate: null
    },
    summary: buildSummaryFromTickets(tickets),
    tickets
});

const ReportsPage = () => {
    const [report, setReport] = useState(null);

    useEffect(() => {
        const loadReports = async () => {
            const [statsResponse, reportsResponse] = await Promise.allSettled([
                adminService.getDashboardStats(),
                adminService.getReports()
            ]);

            const stats = statsResponse.status === 'fulfilled'
                ? (statsResponse.value.data || {})
                : {};
            const reportData = reportsResponse.status === 'fulfilled'
                ? (reportsResponse.value.data || { summary: {}, tickets: [] })
                : null;

            const totalTickets = Number(stats.total_tickets || 0);
            const hasReportTickets = Array.isArray(reportData?.tickets) && reportData.tickets.length > 0;

            if (reportData && (hasReportTickets || totalTickets === 0)) {
                setReport(reportData);
                return;
            }

            const fallbackTickets = await loadAllTicketsForReport();
            setReport(buildFallbackReport(fallbackTickets));
        };

        loadReports().catch(() => setReport({ summary: {}, tickets: [] }));
    }, []);

    if (!report) {
        return <Loader label="Loading reports..." />;
    }

    const summary = report.summary || {};
    const tickets = report.tickets || [];
    const generatedAt = report.generatedAt;
    const filters = report.filters || {};
    const reportRange = filters.startDate && filters.endDate
        ? `${formatDate(filters.startDate)} - ${formatDate(filters.endDate)}`
        : 'All tickets';

    return (
        <div className="space-y-6 print-shell">
            <div className="no-print flex flex-col gap-4 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">Analytics</p>
                    <h1 className="mt-3 text-3xl font-semibold text-slate-900">Operational reporting</h1>
                    <p className="mt-2 text-sm text-slate-500">The printed report now follows the same layout style as your sample PDF.</p>
                </div>

                <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                >
                    <Printer size={18} />
                    Print report
                </button>
            </div>

            <section className="print-report rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5">
                    <h2 className="text-center text-[2rem] font-bold text-[#1a237e]">IT Support Project - Ticket Report</h2>
                    <div className="mt-3 flex flex-col gap-1 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                        <p>Generated: {formatDateTime(generatedAt)}</p>
                        <p>Report Period: {reportRange}</p>
                    </div>
                </div>

                <div className="report-table-wrapper overflow-x-auto">
                    <table className="report-table report-sample-table min-w-full text-left text-[12px] text-slate-700">
                        <thead>
                            <tr>
                                <th className="w-[8%] px-2 py-3">Ticket ID</th>
                                <th className="w-[10%] px-2 py-3">Date</th>
                                <th className="w-[12%] px-2 py-3">Reported By</th>
                                <th className="w-[9%] px-2 py-3">Category</th>
                                <th className="w-[8%] px-2 py-3">Priority</th>
                                <th className="w-[9%] px-2 py-3">Status</th>
                                <th className="w-[26%] px-2 py-3">Issue Description</th>
                                <th className="w-[18%] px-2 py-3">Resolution Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tickets.length ? tickets.map((ticket, index) => (
                                <tr key={ticket.id} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-100/70'}>
                                    <td className="px-2 py-2 font-semibold text-[#1a237e]">{ticket.ticket_number}</td>
                                    <td className="px-2 py-2">{formatDate(ticket.created_at)}</td>
                                    <td className="px-2 py-2">{ticket.customer_name || 'N/A'}</td>
                                    <td className="px-2 py-2">{ticket.category || 'N/A'}</td>
                                    <td className={`px-2 py-2 font-semibold ${getPriorityClassName(ticket.priority)}`}>
                                        {formatLabel(ticket.priority)}
                                    </td>
                                    <td className={`px-2 py-2 font-semibold ${getStatusClassName(ticket.status)}`}>
                                        {formatLabel(ticket.status)}
                                    </td>
                                    <td className="px-2 py-2">{getIssueDescription(ticket)}</td>
                                    <td className="px-2 py-2">{getResolutionNotes(ticket)}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="8" className="px-4 py-6 text-center text-slate-500">
                                        No tickets available for this report.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-4 text-sm text-slate-700">
                    <span className="font-semibold text-slate-800">Summary:</span>
                    {' '}Total Tickets: <span className="font-semibold">{summary.total_tickets ?? 0}</span>
                    {' '}| Open: <span className={`font-semibold ${getStatusClassName('open')}`}>{summary.open_tickets ?? 0}</span>
                    {' '}| In Progress: <span className={`font-semibold ${getStatusClassName('in_progress')}`}>{summary.in_progress_tickets ?? 0}</span>
                    {' '}| Resolved: <span className={`font-semibold ${getStatusClassName('resolved')}`}>{summary.resolved_tickets ?? 0}</span>
                    {' '}| Closed: <span className={`font-semibold ${getStatusClassName('closed')}`}>{summary.closed_tickets ?? 0}</span>
                    {' '}| Urgent: <span className={`font-semibold ${getPriorityClassName('urgent')}`}>{summary.urgent_tickets ?? 0}</span>
                </div>
            </section>
        </div>
    );
};

export default ReportsPage;
