import api from './api';

const persistAuth = (payload) => {
    if (payload?.tokens?.accessToken) {
        localStorage.setItem('accessToken', payload.tokens.accessToken);
        localStorage.setItem('refreshToken', payload.tokens.refreshToken || '');
        localStorage.setItem('user', JSON.stringify(payload.user));
    }
};

const authService = {
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        persistAuth(response.data.data);
        return response.data.data;
    },

    login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        persistAuth(response.data.data);
        return response.data.data;
    },

    logout: async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            // Local cleanup still happens even if the API call fails.
        } finally {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
        }
    },

    getCurrentUser: async () => {
        const response = await api.get('/auth/me');
        return response.data.data;
    },

    forgotPassword: async (email) => {
        const response = await api.post('/auth/forgot-password', { email });
        return response.data;
    },

    getRegistrationOptions: async () => {
        const response = await api.get('/auth/register/options');
        return response.data.data;
    },

    resetPassword: async (token, password, confirmPassword) => {
        const response = await api.post('/auth/reset-password', {
            token,
            password,
            confirmPassword
        });
        return response.data;
    },

    isAuthenticated: () => Boolean(localStorage.getItem('accessToken')),

    getStoredUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }
};

export default authService;
