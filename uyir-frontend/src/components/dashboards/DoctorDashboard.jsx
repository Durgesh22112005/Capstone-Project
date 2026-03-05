// src/components/dashboards/DoctorDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../api/axiosInstance';
import { toast } from 'react-toastify';

export default function DoctorDashboard() {
    const { user, logout } = useAuth();
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axiosInstance.get('/api/doctor/cases')
            .then(res => setCases(res.data))
            .catch(() => toast.error('Failed to load cases.'))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <div style={styles.logo}><span>🚑</span><span style={styles.logoText}>UYIR</span></div>
                <div style={styles.hRight}>
                    <span style={{ ...styles.badge, background: 'rgba(46,196,182,0.15)', color: '#2ec4b6', border: '1px solid rgba(46,196,182,0.3)' }}>🩺 Doctor</span>
                    <span style={styles.userName}>{user?.fullName}</span>
                    <button onClick={logout} style={styles.logoutBtn}>Logout</button>
                </div>
            </div>

            <div style={styles.body}>
                <h2 style={styles.title}>Doctor Dashboard</h2>
                <p style={styles.sub}>Manage your assigned emergency cases and telemedicine sessions</p>

                <div style={styles.statsRow}>
                    {[['📋', 'Total Cases', cases.length],
                    ['🔴', 'Active', cases.filter(c => !['CASE_CLOSED', 'CANCELLED'].includes(c.status)).length],
                    ['✅', 'Resolved', cases.filter(c => c.status === 'CASE_CLOSED').length],
                    ].map(([icon, lbl, val]) => (
                        <div key={lbl} style={styles.statCard} className="glass">
                            <span style={styles.statIcon}>{icon}</span>
                            <span style={styles.statVal}>{val}</span>
                            <span style={styles.statLbl}>{lbl}</span>
                        </div>
                    ))}
                </div>

                <div style={styles.tableCard} className="glass">
                    <h3 style={styles.sectionTitle}>Assigned Emergency Cases</h3>
                    {loading ? (
                        <p style={styles.emptyMsg}>Loading cases...</p>
                    ) : cases.length === 0 ? (
                        <p style={styles.emptyMsg}>No cases assigned yet.</p>
                    ) : (
                        <table style={styles.table}>
                            <thead>
                                <tr style={styles.thead}>
                                    {['Case ID', 'Patient', 'Hospital', 'Status', 'ETA', 'Telemedicine'].map(h => (
                                        <th key={h} style={styles.th}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {cases.map(c => (
                                    <tr key={c.caseId} style={styles.tr}>
                                        <td style={styles.td}>#{c.caseId}</td>
                                        <td style={styles.td}>{c.patientName || '—'}</td>
                                        <td style={styles.td}>{c.assignedHospitalName || '—'}</td>
                                        <td style={styles.td}><StatusBadge status={c.status} /></td>
                                        <td style={styles.td}>{c.estimatedEtaMinutes ? `~${Math.round(c.estimatedEtaMinutes)} min` : '—'}</td>
                                        <td style={styles.td}>
                                            {c.telemedicineUrl ? (
                                                <a href={c.telemedicineUrl} target="_blank" rel="noreferrer" style={styles.joinBtn}>📹 Join</a>
                                            ) : '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

const StatusBadge = ({ status }) => {
    const colors = {
        SOS_TRIGGERED: ['#e63946', 'rgba(230,57,70,0.12)'],
        AMBULANCE_ASSIGNED: ['#f9c74f', 'rgba(249,199,79,0.12)'],
        EN_ROUTE: ['#f9c74f', 'rgba(249,199,79,0.12)'],
        PATIENT_PICKED: ['#2ec4b6', 'rgba(46,196,182,0.12)'],
        HOSPITAL_REACHED: ['#2ec4b6', 'rgba(46,196,182,0.12)'],
        CASE_CLOSED: ['#888', 'rgba(255,255,255,0.06)'],
        CANCELLED: ['#555', 'rgba(255,255,255,0.04)'],
    };
    const [color, bg] = colors[status] || ['#888', 'rgba(255,255,255,0.06)'];
    return (
        <span style={{ padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700, color, background: bg, border: `1px solid ${color}30` }}>
            {status?.replace(/_/g, ' ')}
        </span>
    );
};

const styles = {
    page: { minHeight: '100vh', background: '#0a0a0f', display: 'flex', flexDirection: 'column' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
    logo: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 22 },
    logoText: { fontSize: 20, fontWeight: 900, background: 'linear-gradient(135deg,#e63946,#ff6b6b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
    hRight: { display: 'flex', alignItems: 'center', gap: 12 },
    badge: { padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600 },
    userName: { color: '#888', fontSize: 14 },
    logoutBtn: { padding: '7px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ccc', fontSize: 13, cursor: 'pointer' },
    body: { flex: 1, padding: '32px 28px', maxWidth: 1100, margin: '0 auto', width: '100%' },
    title: { fontSize: 24, fontWeight: 800, marginBottom: 6 },
    sub: { color: '#666', fontSize: 14, marginBottom: 28 },
    statsRow: { display: 'flex', gap: 16, marginBottom: 24 },
    statCard: { flex: 1, padding: '20px 18px', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' },
    statIcon: { fontSize: 28 },
    statVal: { fontSize: 30, fontWeight: 900 },
    statLbl: { fontSize: 12, color: '#666', textTransform: 'uppercase', letterSpacing: 0.5 },
    tableCard: { padding: 24 },
    sectionTitle: { fontSize: 14, fontWeight: 700, color: '#ccc', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16 },
    emptyMsg: { color: '#555', textAlign: 'center', padding: '32px 0', fontSize: 15 },
    table: { width: '100%', borderCollapse: 'collapse' },
    thead: { borderBottom: '1px solid rgba(255,255,255,0.06)' },
    th: { padding: '10px 14px', textAlign: 'left', fontSize: 11, color: '#555', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 },
    tr: { borderBottom: '1px solid rgba(255,255,255,0.04)' },
    td: { padding: '12px 14px', fontSize: 14, color: '#ccc' },
    joinBtn: { padding: '5px 12px', borderRadius: 6, background: 'rgba(46,196,182,0.12)', border: '1px solid rgba(46,196,182,0.3)', color: '#2ec4b6', fontSize: 12, fontWeight: 600, textDecoration: 'none' },
};
