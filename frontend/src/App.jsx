// ============================================================
// Main App Component
// ============================================================

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import HomeRoute from './components/HomeRoute';
import Layout from './layouts/Layout';

// Pages
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import RequestPage from './pages/RequestPage';
import TicketsPage from './pages/TicketsPage';
import TicketDetails from './pages/TicketDetails';
import UsersPage from './pages/UsersPage';
import ProfilePage from './pages/ProfilePage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

function App() {
    return (
        <Router
            future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true
            }}
        >
            <AuthProvider>
                <Toaster position="top-right" />
                
                <Routes>
                    {/* Public Routes */}
                    <Route path="/login" element={<AuthPage />} />
                    <Route path="/register" element={<AuthPage />} />
                    <Route path="/forgot-password" element={<AuthPage />} />
                    <Route path="/reset-password" element={<AuthPage />} />

                    {/* Protected Routes */}
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Layout>
                                    <Dashboard />
                                </Layout>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/tickets"
                        element={
                            <ProtectedRoute>
                                <Layout>
                                    <TicketsPage />
                                </Layout>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/tickets/:ticketId"
                        element={
                            <ProtectedRoute>
                                <Layout>
                                    <TicketDetails />
                                </Layout>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <Layout>
                                    <ProfilePage />
                                </Layout>
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Routes */}
                    <Route
                        path="/users"
                        element={
                            <ProtectedRoute requiredRole={['admin']}>
                                <Layout>
                                    <UsersPage />
                                </Layout>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/reports"
                        element={
                            <ProtectedRoute requiredRole={['admin']}>
                                <Layout>
                                    <ReportsPage />
                                </Layout>
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/settings"
                        element={
                            <ProtectedRoute requiredRole={['admin']}>
                                <Layout>
                                    <SettingsPage />
                                </Layout>
                            </ProtectedRoute>
                        }
                    />

                    {/* Home / Public Routes */}
                    <Route path="/" element={<HomeRoute />} />
                    <Route path="/request_page" element={<RequestPage />} />
                    <Route path="/support_queue" element={
                        <ProtectedRoute>
                            <Layout>
                                <Dashboard />
                            </Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/unauthorized" element={<div className="flex min-h-screen items-center justify-center text-xl font-semibold text-slate-700">Unauthorized access</div>} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;
