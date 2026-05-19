import api from './api';

const adminService = {
    getDashboardStats: async () => {
        const response = await api.get('/admin/dashboard/stats');
        return response.data;
    },

    getReports: async (params) => {
        const response = await api.get('/admin/reports', { params });
        return response.data;
    },

    getDepartments: async () => {
        const response = await api.get('/admin/departments');
        return response.data;
    },

    getCategories: async () => {
        const response = await api.get('/admin/categories');
        return response.data;
    }
};

export default adminService;
