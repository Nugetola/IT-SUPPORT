import React, { useEffect, useState } from 'react';
import adminService from '../services/adminService';
import Loader from '../components/Loader';

const SettingsPage = () => {
    const [data, setData] = useState(null);

    useEffect(() => {
        const loadSettings = async () => {
            const [departmentsResponse, categoriesResponse] = await Promise.all([
                adminService.getDepartments(),
                adminService.getCategories()
            ]);
            setData({
                departments: departmentsResponse.data,
                categories: categoriesResponse.data
            });
        };

        loadSettings().catch(() => setData({ departments: [], categories: [] }));
    }, []);

    if (!data) {
        return <Loader label="Loading platform settings..." />;
    }

    return (
        <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                <h1 className="text-2xl font-semibold text-slate-900">Departments</h1>
                <div className="mt-5 space-y-3">
                    {data.departments.map((department) => (
                        <div key={department.id} className="rounded-2xl border border-slate-200 p-4">
                            <p className="font-semibold text-slate-900">{department.name}</p>
                            <p className="mt-1 text-sm text-slate-500">{department.description}</p>
                        </div>
                    ))}
                </div>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-semibold text-slate-900">Categories</h2>
                <div className="mt-5 space-y-3">
                    {data.categories.map((category) => (
                        <div key={category.id} className="rounded-2xl border border-slate-200 p-4">
                            <p className="font-semibold text-slate-900">{category.name}</p>
                            <p className="mt-1 text-sm text-slate-500">{category.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
