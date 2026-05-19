import React from 'react';
import { formatTicketLabel, statusStyles } from '../utils/ticketUi';

const StatusBadge = ({ status }) => (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status] || 'bg-slate-100 text-slate-700'}`}>
        {formatTicketLabel(status)}
    </span>
);

export default StatusBadge;
