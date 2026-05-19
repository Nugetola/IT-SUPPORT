import React, { useEffect, useState } from 'react';
import adminService from '../services/adminService';
import Loader from '../components/Loader';

const ReportsPage = () => {
    const [data, setData] = useState(null);

    useEffect(() => {
        const loadReports = async () => {
            const [statsResponse, reportsResponse] = await Promise.all([
                adminService.getDashboardStats(),
                adminService.getReports()
            ]);
            setData({
                stats: statsResponse.data,
                report: reportsResponse.data
            });
        };

        loadReports().catch(() => setData({ stats: {}, report: {} }));
    }, []);

    if (!data) {
        return <Loader label="Loading reports..." />;
    }

    const cards = [
        ['Total Tickets', data.report.total_tickets],
        ['Resolved Tickets', data.report.resolved_tickets],
        ['Urgent Tickets', data.report.urgent_tickets],
        ['Average Resolution Days', data.report.avg_resolution_days]
    ];

    return (
        <div className="space-y-6">
            <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">Analytics</p>
                <h1 className="mt-3 text-3xl font-semibold text-slate-900">Operational reporting</h1>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {cards.map(([label, value]) => (
                    <div key={label} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="mt-3 text-3xl font-semibold text-slate-900">{value ?? 0}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ReportsPage;
