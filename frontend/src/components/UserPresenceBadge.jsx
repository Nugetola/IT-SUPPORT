import React from 'react';

const UserPresenceBadge = ({ presence }) => {
    const label = presence === 'online' ? 'online' : 'offline';

    return (
        <span
            className={
                presence === 'online'
                    ? 'inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700'
                    : 'inline-flex items-center rounded-full bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-500'
            }
        >
            {label}
        </span>
    );
};

export default UserPresenceBadge;

