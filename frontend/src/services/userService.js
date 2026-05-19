import api from './api';

const userService = {
    getProfile: async () => {
        const response = await api.get('/users/profile');
        return response.data;
    },

    updateProfile: async (payload) => {
        const response = await api.put('/users/profile', payload);
        return response.data;
    },

    getUsers: async (params) => {
        const response = await api.get('/users', { params });
        return response.data;
    },

    // Admin: get platform users with current presence
    getUsersPresence: async (params = {}) => {
        const response = await api.get('/admin/users/presence', { params });
        return response.data;
    },


    createUser: async (payload) => {
        const response = await api.post('/users', payload);
        return response.data;
    },

    // Admin: update user
    updateUser: async (userId, payload) => {
        const response = await api.put(`/users/${userId}`, payload);
        return response.data;
    },

    // Admin: soft delete user
    deleteUser: async (userId) => {
        const response = await api.delete(`/users/${userId}`);
        return response.data;
    }
};

export default userService;

