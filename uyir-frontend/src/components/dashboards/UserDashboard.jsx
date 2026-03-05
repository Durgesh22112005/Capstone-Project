// src/components/dashboards/UserDashboard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const TIPS = [
    { icon: '🧯', text: 'Keep calm. Help is optimized to reach you in under 5 minutes.' },
    { icon: '📍', text: 'Enable GPS always for faster ambulance dispatch.' },
    { icon: '👨‍👩‍👧', text: 'Keep your emergency contacts up to date in your profile.' },
];

export default function UserDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    return (
        <div style={styles.page}>
            <DashHeader user={user} onLogout={logout} />
            <div style={styles.body}>
                <div style={styles.welcome}>
                    <h1 style={styles.welcomeTitle}>Hello, {user?.fullName?.split(' ')[0]} 👋</h1>
                    <p style={styles.welcomeSub}>Your emergency system is <span style={{ color: '#2ec4b6', fontWeight: 700 }}>active</span> and ready.</p>
                </div>

                <button onClick={() => navigate('/sos')} style={styles.sosBlock}>
                    <span style={styles.sosIcon}>🆘</span>
                    <div>
                        <p style={styles.sosLabel}>Emergency SOS</p>
                        <p style={styles.sosSub}>Tap to trigger emergency response</p>
                    </div>
                    <span style={styles.arrow}>→</span>
                </button>

                <div style={styles.tipsGrid}>
                    {TIPS.map((tip, i) => (
                        <div key={i} style={styles.tipCard} className="glass">
                            <span style={styles.tipIcon}>{tip.icon}</span>
                            <p style={styles.tipText}>{tip.text}</p>
                        </div>
                    ))}
                </div>

                <div style={styles.infoRow}>
                    <div style={styles.infoCard} className="glass">
                        <p style={styles.infoLabel}>Registered Email</p>
                        <p style={styles.infoValue}>{user?.email}</p>
                    </div>
                    <div style={styles.infoCard} className="glass">
                        <p style={styles.infoLabel}>Role</p>
                        <p style={styles.infoValue}>{user?.role?.replace('ROLE_', '')}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

const DashHeader = ({ user, onLogout }) => (
    <div style={styles.header}>
        <div style={styles.logo}><span style={styles.logoEmoji}>🚑</span><span style={styles.logoText}>UYIR</span></div>
        <div style={styles.hRight}>
            <span style={styles.userName}>{user?.fullName}</span>
            <button onClick={onLogout} style={styles.logoutBtn}>Logout</button>
        </div>
    </div>
);

const styles = {
    page: { minHeight: '100vh', background: '#0a0a0f', display: 'flex', flexDirection: 'column' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
    logo: { display: 'flex', alignItems: 'center', gap: 10 },
    logoEmoji: { fontSize: 24 },
    logoText: { fontSize: 20, fontWeight: 900, background: 'linear-gradient(135deg,#e63946,#ff6b6b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
    hRight: { display: 'flex', alignItems: 'center', gap: 16 },
    userName: { color: '#888', fontSize: 14 },
    logoutBtn: { padding: '7px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ccc', fontSize: 13, cursor: 'pointer' },
    body: { flex: 1, maxWidth: 700, margin: '0 auto', padding: '32px 24px', width: '100%', display: 'flex', flexDirection: 'column', gap: 24 },
    welcome: {},
    welcomeTitle: { fontSize: 28, fontWeight: 800, marginBottom: 6 },
    welcomeSub: { color: '#888', fontSize: 15 },
    sosBlock: { display: 'flex', alignItems: 'center', gap: 20, padding: '24px 28px', borderRadius: 16, background: 'linear-gradient(135deg, rgba(230,57,70,0.15) 0%, rgba(193,18,31,0.08) 100%)', border: '1px solid rgba(230,57,70,0.3)', cursor: 'pointer', transition: 'transform 0.15s' },
    sosIcon: { fontSize: 44, flexShrink: 0 },
    sosLabel: { fontSize: 18, fontWeight: 800, color: '#e63946', marginBottom: 4 },
    sosSub: { fontSize: 13, color: '#888' },
    arrow: { marginLeft: 'auto', fontSize: 22, color: '#e63946' },
    tipsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 },
    tipCard: { padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: 10 },
    tipIcon: { fontSize: 26 },
    tipText: { fontSize: 13, color: '#888', lineHeight: 1.6 },
    infoRow: { display: 'flex', gap: 12 },
    infoCard: { flex: 1, padding: 18 },
    infoLabel: { fontSize: 11, color: '#555', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
    infoValue: { fontSize: 15, fontWeight: 600 },
};
