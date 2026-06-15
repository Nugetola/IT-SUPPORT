import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const hasAgentToken = () => {
    return Boolean(
        localStorage.getItem('agentToken') ||
        sessionStorage.getItem('agentToken') ||
        localStorage.getItem('accessToken') ||
        sessionStorage.getItem('accessToken')
    );
};

const ProtectedRoute = ({ children, requiredRole = null }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    const tokenExists = hasAgentToken();

    if (!tokenExists && !user) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole) {
        const role = user?.role || null;
        if (!role || !requiredRole.includes(role)) {
            return <Navigate to="/unauthorized" replace />;
        }
    }

    return children;
};

export default ProtectedRoute;
