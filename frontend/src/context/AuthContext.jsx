// ============================================================
// Authentication Context
// ============================================================

import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Check if user is already logged in on mount
    useEffect(() => {
        const initializeAuth = async () => {
            const storedUser = authService.getStoredUser();
            if (!storedUser || !authService.isAuthenticated()) {
                setLoading(false);
                return;
            }

            try {
                const currentUser = await authService.getCurrentUser();
                setUser(currentUser);
                localStorage.setItem('user', JSON.stringify(currentUser));
            } catch (err) {
                authService.logout();
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();
    }, []);

    /**
     * Login handler
     */
    const login = async (email, password) => {
        setLoading(true);
        setError(null);
        try {
            const payload = await authService.login(email, password);
            setUser(payload.user);
            return payload;
        } catch (err) {
            const errorMessage = err.response?.data?.error?.message || err.response?.data?.message || 'Login failed';
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    /**
     * Logout handler
     */
    const logout = async () => {
        await authService.logout();
        setUser(null);
        setError(null);
    };

    /**
     * Register handler
     */
    const register = async (userData) => {
        setLoading(true);
        setError(null);
        try {
            const payload = await authService.register(userData);
            setUser(payload.user);
            return payload;
        } catch (err) {
            const errorMessage = err.response?.data?.error?.message || err.response?.data?.message || 'Registration failed';
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    /**
     * Update user profile
     */
    const updateUser = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const value = {
        user,
        loading,
        error,
        login,
        logout,
        register,
        updateUser,
        isAuthenticated: !!user
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
