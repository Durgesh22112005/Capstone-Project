// src/components/dashboards/AmbulanceDashboard.jsx — UPDATED with STOMP GPS push
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../api/axiosInstance';
import useWebSocket from '../../hooks/useWebSocket';
import { toast } from 'react-toastify';

export default function AmbulanceDashboard() {
    const { user, logout } = useAuth();
    const [assignment, setAssignment] = useState(null);
    const [status, setStatus] = useState('AVAILABLE');
    const [loading, setLoading] = useState(true);

    // Subscribe to case channel for awareness
    const { connected } = useWebSocket(
        assignment?.caseId ? `/topic/tracking/${assignment.caseId}` : null
    );

    // Fetch current assignment
    useEffect(() => {
        axiosInstance.get('/api/ambulance/my-assignment')
            .then(res => {
                if (res.data) {
                    setAssignment(res.data);
                    setStatus(res.data.status || 'DISPATCHED');
                }
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    // Push live GPS every 10 seconds when dispatched
    useEffect(() => {
        if (!assignment?.caseId) return;

        const pushGPS = () => {
            navigator.geolocation.getCurrentPosition(
                ({ coords }) => {
                    axiosInstance.post('/api/ambulance/update-location', {
                        caseId: assignment.caseId,
                        latitude: coords.latitude,
                        longitude: coords.longitude,
                    }).catch(() => { });
                },
                () => { },
                { enableHighAccuracy: true, timeout: 5000 }
            );
        };

        pushGPS();
        const interval = setInterval(pushGPS, 10000);
        return () => clearInterval(interval);
    }, [assignment?.caseId]);

    // Update case lifecycle status
    const updateCaseStatus = async (newStatus) => {
        if (!assignment?.caseId) return;
        try {
            await axiosInstance.post(`/api/ambulance/case/${assignment.caseId}/status?status=${newStatus}`);
            setAssignment(prev => ({ ...prev, status: newStatus }));
            if (newStatus === 'CASE_CLOSED') {
                setAssignment(null);
                setStatus('AVAILABLE');
            }
            toast.success(`Status updated: ${newStatus.replace(/_/g, ' ')}`);
        } catch { toast.error('Status update failed.'); }
    };

    // Toggle driver availability
    const updateDriverStatus = async (s) => {
        try {
            await axiosInstance.post(`/api/ambulance/status?status=${s}`);
            setStatus(s);
            toast.success(`You are now ${s}`);
        } catch { toast.error('Update failed.'); }
    };

    const statusColors = {
        AVAILABLE: '#2ec4b6', DISPATCHED: '#f9c74f',
        EN_ROUTE: '#e63946', RETURNING: '#888', MAINTENANCE: '#555',
    };
    const col = statusColors[status] || '#888';

    return (
        <div style={styles.page}>
            {/* Header */}
            <div style={styles.header}>
                <div style={styles.logo}>
                    <span>🚑</span>
                    <span style={styles.logoText}>UYIR</span>
                </div>
                <div style={styles.hRight}>
                    <span style={{ ...styles.badge, color: col, background: `${col}18`, border: `1px solid ${col}40` }}>
                        ● {status}
                    </span>
                    <span style={{ fontSize: 12, color: connected ? '#2ec4b6' : '#555' }}>
                        {connected ? '🟢 Live' : '⚪ Idle'}
                    </span>
                    <span style={styles.userName}>{user?.fullName}</span>
                    <button onClick={logout} style={styles.logoutBtn}>Logout</button>
                </div>
            </div>

            <div style={styles.body}>
                <h2 style={styles.title}>Ambulance Driver Panel</h2>
                <p style={styles.sub}>Manage dispatch, track your assignment, and update case lifecycle</p>

                {/* Availability control */}
                <div style={styles.card} className="glass">
                    <h3 style={styles.sectionTitle}>My Availability</h3>
                    <div style={styles.btnRow}>
                        {['AVAILABLE', 'MAINTENANCE'].map(s => (
                            <button key={s} onClick={() => updateDriverStatus(s)}
                                style={{
                                    ...styles.toggleBtn,
                                    color: status === s ? statusColors[s] : '#555',
                                    background: status === s ? `${statusColors[s]}18` : 'rgba(255,255,255,0.03)',
                                    border: `1px solid ${status === s ? `${statusColors[s]}50` : 'rgba(255,255,255,0.08)'}`,
                                }}>
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Active Dispatch */}
                {loading ? (
                    <div style={styles.card} className="glass">
                        <p style={styles.emptyMsg}>Loading...</p>
                    </div>
                ) : assignment ? (
                    <div style={styles.card} className="glass">
                        <h3 style={styles.sectionTitle}>🚨 Active Dispatch — Case #{assignment.caseId}</h3>

                        {/* Case lifecycle buttons */}
                        <div style={styles.lifecycleRow}>
                            {[
                                ['EN_ROUTE', '🚗 En Route'],
                                ['PATIENT_PICKED', '👤 Picked Up'],
                                ['HOSPITAL_REACHED', '🏥 At Hospital'],
                                ['CASE_CLOSED', '✅ Close Case'],
                            ].map(([s, label]) => (
                                <button key={s} onClick={() => updateCaseStatus(s)}
                                    style={{
                                        ...styles.lifecycleBtn,
                                        opacity: assignment.status === s ? 1 : 0.6,
                                        border: assignment.status === s
                                            ? '1px solid rgba(230,57,70,0.6)'
                                            : '1px solid rgba(255,255,255,0.08)',
                                    }}>
                                    {label}
                                </button>
                            ))}
                        </div>

                        {/* Patient / Hospital info */}
                        <div style={styles.infoBlock}>
                            {[
                                ['📍', 'Patient Location', assignment.patientAddress || `${assignment.patientLatitude}, ${assignment.patientLongitude}`],
                                ['🏥', 'Hospital', assignment.assignedHospitalName],
                                ['⏱️', 'ETA', `~${Math.round(assignment.estimatedEtaMinutes || 0)} min`],
                            ].map(([icon, lbl, val]) => (
                                <div key={lbl} style={styles.infoRow}>
                                    <span style={styles.infoIcon}>{icon}</span>
                                    <div>
                                        <p style={styles.infoLabel}>{lbl}</p>
                                        <p style={styles.infoValue}>{val || '—'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Navigation buttons */}
                        <div style={styles.navRow}>
                            <button style={styles.navBtn}
                                onClick={() => window.open(`https://maps.google.com?q=${assignment.patientLatitude},${assignment.patientLongitude}`)}>
                                🗺️ Navigate to Patient
                            </button>
                            <button style={styles.navBtnAlt}
                                onClick={() => window.open(`https://maps.google.com?q=${assignment.hospitalLatitude},${assignment.hospitalLongitude}`)}>
                                🏥 Navigate to Hospital
                            </button>
                        </div>
                    </div>
                ) : (
                    <div style={styles.card} className="glass">
                        <p style={styles.emptyMsg}>✅ No active dispatch. You are available for assignment.</p>
                    </div>
                )}

                {/* GPS status note */}
                <div style={{ ...styles.card, ...styles.gpsNote }} className="glass">
                    <span style={{ fontSize: 22 }}>📡</span>
                    <p style={{ fontSize: 13, color: '#2ec4b6', margin: 0 }}>
                        Your GPS location is being shared with dispatch every 10 seconds.
                    </p>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: '100vh', background: '#0a0a0f', display: 'flex', flexDirection: 'column' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
    logo: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 22 },
    logoText: { fontSize: 20, fontWeight: 900, background: 'linear-gradient(135deg,#e63946,#ff6b6b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
    hRight: { display: 'flex', alignItems: 'center', gap: 12 },
    badge: { padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600 },
    userName: { color: '#888', fontSize: 14 },
    logoutBtn: { padding: '7px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ccc', fontSize: 13, cursor: 'pointer' },
    body: { flex: 1, padding: '32px 28px', maxWidth: 800, margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: 20 },
    title: { fontSize: 24, fontWeight: 800, marginBottom: 4 },
    sub: { color: '#666', fontSize: 14 },
    card: { padding: 22 },
    sectionTitle: { fontSize: 13, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16 },
    btnRow: { display: 'flex', gap: 12 },
    toggleBtn: { padding: '10px 22px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' },
    lifecycleRow: { display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 },
    lifecycleBtn: { padding: '10px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', color: '#ccc', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' },
    infoBlock: { display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 },
    infoRow: { display: 'flex', alignItems: 'center', gap: 14 },
    infoIcon: { fontSize: 22, minWidth: 28 },
    infoLabel: { fontSize: 11, color: '#555', textTransform: 'uppercase', letterSpacing: 0.5, margin: 0 },
    infoValue: { fontSize: 15, fontWeight: 600, color: '#f1f1f1', marginTop: 2 },
    navRow: { display: 'flex', gap: 12 },
    navBtn: { flex: 1, padding: '13px', borderRadius: 10, background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer' },
    navBtnAlt: { flex: 1, padding: '13px', borderRadius: 10, background: 'rgba(46,196,182,0.1)', border: '1px solid rgba(46,196,182,0.3)', color: '#2ec4b6', fontWeight: 700, fontSize: 14, cursor: 'pointer' },
    emptyMsg: { color: '#555', textAlign: 'center', padding: '24px 0', fontSize: 15 },
    gpsNote: { display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(46,196,182,0.06)', border: '1px solid rgba(46,196,182,0.15)' },
};
