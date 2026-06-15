import React from 'react';
import { Navigate } from 'react-router-dom';

const HomeRoute = () => {
    return <Navigate to="/request_page" replace />;
};

export default HomeRoute;