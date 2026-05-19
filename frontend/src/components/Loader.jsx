import React from 'react';

const Loader = ({ label = 'Loading workspace...' }) => (
    <div className="flex min-h-[240px] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-teal-600" />
            <p className="text-sm font-medium text-slate-500">{label}</p>
        </div>
    </div>
);

export default Loader;
