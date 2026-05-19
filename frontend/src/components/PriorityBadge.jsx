import React from 'react';
import { formatTicketLabel, priorityStyles } from '../utils/ticketUi';

const PriorityBadge = ({ priority }) => (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[priority] || 'bg-slate-100 text-slate-700'}`}>
        {formatTicketLabel(priority)}
    </span>
);

export default PriorityBadge;
