// src/components/dashboards/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../api/axiosInstance';
import { toast } from 'react-toastify';

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({ totalCases: 0, activeCases: 0, totalUsers: 0, suspendedUsers: 0 });
    const [misuse, setMisuse] = useState([]);
    const [cases, setCases] = useState([]);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        axiosInstance.get('/api/admin/stats').then(r => setStats(r.data)).catch(() => { });
        axiosInstance.get('/api/admin/misuse-logs').then(r => setMisuse(r.data)).catch(() => { });
        axiosInstance.get('/api/admin/cases').then(r => setCases(r.data)).catch(() => { });
    }, []);

    const handleUnsuspend = async (userId) => {
        try {
            await axiosInstance.post(`/api/admin/unsuspend/${userId}`);
            toast.success('User unsuspended.');
            setMisuse(prev => prev.filter(m => m.userId !== userId));
        } catch { toast.error('Failed to unsuspend.'); }
    };

    const TABS = ['overview', 'cases', 'misuse'];

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <div style={styles.logo}><span>🚑</span><span style={styles.logoText}>UYIR</span></div>
                <div style={styles.hRight}>
                    <span style={{ ...styles.badge, background: 'rgba(249,199,79,0.15)', color: '#f9c74f', border: '1px solid rgba(249,199,79,0.3)' }}>🛡️ Admin</span>
                    <span style={styles.userName}>{user?.fullName}</span>
                    <button onClick={logout} style={styles.logoutBtn}>Logout</button>
                </div>
            </div>

            <div style={styles.body}>
                <h2 style={styles.title}>Admin Control Panel</h2>

                {/* Stat cards */}
                <div style={styles.statsRow}>
                    {[
                        ['📋', 'Total Cases', stats.totalCases, '#e63946'],
                        ['🔴', 'Active Cases', stats.activeCases, '#f9c74f'],
                        ['👥', 'Total Users', stats.totalUsers, '#2ec4b6'],
                        ['🔒', 'Suspended Users', stats.suspendedUsers, '#888'],
                    ].map(([icon, lbl, val, color]) => (
                        <div key={lbl} style={styles.statCard} className="glass">
                            <span style={styles.statIcon}>{icon}</span>
                            <span style={{ ...styles.statVal, color }}>{val}</span>
                            <span style={styles.statLbl}>{lbl}</span>
                        </div>
                    ))}
                </div>

                {/* Tab Nav */}
                <div style={styles.tabNav}>
                    {TABS.map(t => (
                        <button key={t} onClick={() => setActiveTab(t)}
                            style={{ ...styles.tabBtn, ...(activeTab === t ? styles.tabBtnActive : {}) }}>
                            {t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div style={styles.card} className="glass fade-in">
                        <h3 style={styles.sectionTitle}>System Overview</h3>
                        <p style={{ color: '#666', lineHeight: 1.8 }}>
                            UYIR Emergency System is operational. Monitor active cases, manage misuse reports,
                            and review system statistics from this panel. All SOS events are logged and traceable.
                        </p>
                        <div style={styles.alertBox}>
                            ⚠️ {stats.suspendedUsers} users are currently suspended due to misuse flags.
                        </div>
                    </div>
                )}

                {/* Cases Tab */}
                {activeTab === 'cases' && (
                    <div style={styles.card} className="glass fade-in">
                        <h3 style={styles.sectionTitle}>All Emergency Cases</h3>
                        {cases.length === 0 ? (
                            <p style={styles.emptyMsg}>No cases found.</p>
                        ) : (
                            <table style={styles.table}>
                                <thead><tr style={styles.thead}>
                                    {['Case ID', 'Patient', 'Hospital', 'Status', 'SOS Time'].map(h => <th key={h} style={styles.th}>{h}</th>)}
                                </tr></thead>
                                <tbody>
                                    {cases.slice(0, 20).map(c => (
                                        <tr key={c.caseId} style={styles.tr}>
                                            <td style={styles.td}>#{c.caseId}</td>
                                            <td style={styles.td}>{c.patientName || '—'}</td>
                                            <td style={styles.td}>{c.assignedHospitalName || '—'}</td>
                                            <td style={styles.td}><StatusChip status={c.status} /></td>
                                            <td style={styles.td}>{c.triggeredAt ? new Date(c.triggeredAt).toLocaleString() : '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* Misuse Tab */}
                {activeTab === 'misuse' && (
                    <div style={styles.card} className="glass fade-in">
                        <h3 style={styles.sectionTitle}>Misuse / Abuse Reports</h3>
                        {misuse.length === 0 ? (
                            <p style={styles.emptyMsg}>No misuse reports.</p>
                        ) : (
                            <table style={styles.table}>
                                <thead><tr style={styles.thead}>
                                    {['User', 'Reason', 'Action', 'Flagged At', 'Manage'].map(h => <th key={h} style={styles.th}>{h}</th>)}
                                </tr></thead>
                                <tbody>
                                    {misuse.map((m, i) => (
                                        <tr key={i} style={styles.tr}>
                                            <td style={styles.td}>{m.userName || m.userId}</td>
                                            <td style={styles.td}>{m.reason}</td>
                                            <td style={styles.td}><ActionChip action={m.actionTaken} /></td>
                                            <td style={styles.td}>{m.flaggedAt ? new Date(m.flaggedAt).toLocaleDateString() : '—'}</td>
                                            <td style={styles.td}>
                                                {m.actionTaken === 'SUSPENDED' && (
                                                    <button onClick={() => handleUnsuspend(m.userId)} style={styles.unsuspendBtn}>
                                                        Unsuspend
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

const StatusChip = ({ status }) => {
    const c = status === 'CASE_CLOSED' ? '#2ec4b6' : status?.includes('SOS') ? '#e63946' : '#f9c74f';
    return <span style={{ fontSize: 11, fontWeight: 700, color: c, background: `${c}18`, padding: '2px 8px', borderRadius: 5 }}>{status?.replace(/_/g, ' ')}</span>;
};

const ActionChip = ({ action }) => {
    const c = action === 'SUSPENDED' ? '#e63946' : action === 'WARNING' ? '#f9c74f' : '#555';
    return <span style={{ fontSize: 11, fontWeight: 700, color: c, background: `${c}18`, padding: '2px 8px', borderRadius: 5 }}>{action}</span>;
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
    body: { flex: 1, padding: '32px 28px', maxWidth: 1100, margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: 24 },
    title: { fontSize: 24, fontWeight: 800 },
    statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 },
    statCard: { padding: '20px 16px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' },
    statIcon: { fontSize: 28 },
    statVal: { fontSize: 32, fontWeight: 900 },
    statLbl: { fontSize: 11, color: '#555', textTransform: 'uppercase', letterSpacing: 0.5 },
    tabNav: { display: 'flex', gap: 8 },
    tabBtn: { padding: '9px 20px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#666', fontSize: 13, fontWeight: 500, cursor: 'pointer' },
    tabBtnActive: { background: 'rgba(230,57,70,0.12)', border: '1px solid rgba(230,57,70,0.3)', color: '#e63946', fontWeight: 700 },
    card: { padding: 24 },
    sectionTitle: { fontSize: 13, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16 },
    alertBox: { marginTop: 20, padding: '12px 16px', background: 'rgba(230,57,70,0.08)', border: '1px solid rgba(230,57,70,0.2)', borderRadius: 10, color: '#e63946', fontSize: 13 },
    emptyMsg: { color: '#555', textAlign: 'center', padding: '24px 0' },
    table: { width: '100%', borderCollapse: 'collapse' },
    thead: { borderBottom: '1px solid rgba(255,255,255,0.06)' },
    th: { padding: '10px 14px', textAlign: 'left', fontSize: 11, color: '#555', textTransform: 'uppercase', letterSpacing: 0.5 },
    tr: { borderBottom: '1px solid rgba(255,255,255,0.04)' },
    td: { padding: '12px 14px', fontSize: 14, color: '#ccc' },
    unsuspendBtn: { padding: '5px 12px', borderRadius: 6, background: 'rgba(46,196,182,0.1)', border: '1px solid rgba(46,196,182,0.3)', color: '#2ec4b6', fontSize: 12, fontWeight: 600, cursor: 'pointer' },
};
