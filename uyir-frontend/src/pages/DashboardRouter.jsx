// src/pages/DashboardRouter.jsx
import React from 'react';
import { useAuth } from '../context/AuthContext';
import UserDashboard from '../components/dashboards/UserDashboard';
import DoctorDashboard from '../components/dashboards/DoctorDashboard';
import AmbulanceDashboard from '../components/dashboards/AmbulanceDashboard';
import AdminDashboard from '../components/dashboards/AdminDashboard';

export default function DashboardRouter() {
    const { user } = useAuth();

    switch (user?.role) {
        case 'ROLE_PATIENT': return <UserDashboard />;
        case 'ROLE_DOCTOR': return <DoctorDashboard />;
        case 'ROLE_AMBULANCE': return <AmbulanceDashboard />;
        case 'ROLE_ADMIN': return <AdminDashboard />;
        default: return <div style={{ color: '#888', padding: 40 }}>Unknown role.</div>;
    }
}
