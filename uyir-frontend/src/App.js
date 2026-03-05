// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OtpVerifyPage from './pages/OtpVerifyPage';
import SOSPage from './pages/SOSPage';
import TrackingPage from './pages/TrackingPage';
import DashboardRouter from './pages/DashboardRouter';

// ── Protected Route ──────────────────────────────────────────
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();
    if (loading) return <div className="loading-screen">Loading...</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(user.role))
        return <Navigate to="/dashboard" replace />;
    return children;
};

// ── App Routes ───────────────────────────────────────────────
const AppRoutes = () => {
    const { user } = useAuth();
    return (
        <Routes>
            {/* Public */}
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
            <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <RegisterPage />} />
            <Route path="/verify-otp" element={<OtpVerifyPage />} />

            {/* Protected */}
            <Route path="/sos" element={
                <ProtectedRoute allowedRoles={['ROLE_PATIENT']}>
                    <SOSPage />
                </ProtectedRoute>
            } />
            <Route path="/tracking/:caseId" element={
                <ProtectedRoute>
                    <TrackingPage />
                </ProtectedRoute>
            } />
            <Route path="/dashboard/*" element={
                <ProtectedRoute>
                    <DashboardRouter />
                </ProtectedRoute>
            } />

            {/* Root redirect */}
            <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
                <ToastContainer
                    position="top-right"
                    theme="dark"
                    autoClose={4000}
                    toastStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)' }}
                />
            </BrowserRouter>
        </AuthProvider>
    );
}
