export const statusStyles = {
    open: 'bg-sky-100 text-sky-700',
    pending: 'bg-amber-100 text-amber-700',
    in_progress: 'bg-indigo-100 text-indigo-700',
    resolved: 'bg-emerald-100 text-emerald-700',
    closed: 'bg-slate-200 text-slate-700'
};

export const priorityStyles = {
    low: 'bg-emerald-100 text-emerald-700',
    medium: 'bg-amber-100 text-amber-700',
    high: 'bg-orange-100 text-orange-700',
    urgent: 'bg-rose-100 text-rose-700'
};

export const formatTicketLabel = (value = '') =>
    value.replaceAll('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase());
