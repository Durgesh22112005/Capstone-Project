// src/pages/SOSPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { triggerSOS, cancelSOS } from '../api/sosApi';

const PHASES = ['Locating you...', 'Scoring hospitals...', 'Assigning ambulance...', 'Confirming...'];

export default function SOSPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [state, setState] = useState('IDLE'); // IDLE | LOCATING | TRIGGERING | ACTIVE
    const [phase, setPhase] = useState(0);
    const [caseData, setCaseData] = useState(null);
    const [coords, setCoords] = useState(null);

    // Animate phases during trigger
    useEffect(() => {
        if (state !== 'TRIGGERING') return;
        const timer = setInterval(() => {
            setPhase(p => (p + 1 < PHASES.length ? p + 1 : p));
        }, 900);
        return () => clearInterval(timer);
    }, [state]);

    const handleSOS = () => {
        if (state === 'ACTIVE') return;
        setState('LOCATING');

        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const { latitude, longitude } = pos.coords;
                setCoords({ latitude, longitude });
                setState('TRIGGERING');
                setPhase(0);
                try {
                    const res = await triggerSOS({ latitude, longitude, patientEmail: user?.email });
                    setCaseData(res.data);
                    setState('ACTIVE');
                    toast.success('🚑 Ambulance dispatched! Help is on the way.');
                } catch (err) {
                    setState('IDLE');
                    toast.error(err.response?.data?.error || 'SOS trigger failed. Please try again.');
                }
            },
            (err) => {
                setState('IDLE');
                toast.error('Location access denied. Enable GPS and try again.');
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    };

    const handleCancel = async () => {
        if (!caseData?.caseId) return;
        if (!window.confirm('Are you sure you want to cancel emergency services?')) return;
        try {
            await cancelSOS(caseData.caseId, user?.email);
            setState('IDLE');
            setCaseData(null);
            toast.info('Emergency case cancelled.');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Cancel failed.');
        }
    };

    const goTracking = () => navigate(`/tracking/${caseData.caseId}`);

    return (
        <div style={styles.page}>
            {/* Header */}
            <div style={styles.header}>
                <div style={styles.logoRow}>
                    <span style={styles.logoEmoji}>🚑</span>
                    <span style={styles.logoText}>UYIR</span>
                </div>
                <div style={styles.userRow}>
                    <span style={styles.userName}>👤 {user?.fullName}</span>
                    <button onClick={logout} style={styles.logoutBtn}>Logout</button>
                </div>
            </div>

            {/* Main content */}
            <div style={styles.content}>
                {state === 'IDLE' && (
                    <div style={styles.idleSection} className="fade-in">
                        <p style={styles.instruction}>Press the button below in case of a medical emergency</p>
                        <button onClick={handleSOS} style={styles.sosBtn} className="sos-pulse">
                            <span style={styles.sosBtnIcon}>🆘</span>
                            <span style={styles.sosBtnText}>SOS</span>
                            <span style={styles.sosBtnSub}>Press for Emergency</span>
                        </button>
                        <p style={styles.warning}>⚠️ False alarms result in account suspension</p>
                    </div>
                )}

                {state === 'LOCATING' && (
                    <div style={styles.statusSection} className="fade-in">
                        <div style={styles.spinner} />
                        <p style={styles.statusText}>Acquiring your GPS location...</p>
                    </div>
                )}

                {state === 'TRIGGERING' && (
                    <div style={styles.statusSection} className="fade-in">
                        <div style={styles.phaseRing}>
                            <span style={styles.phaseEmoji}>⚡</span>
                        </div>
                        <p style={styles.statusText}>{PHASES[phase]}</p>
                        <div style={styles.progressBar}>
                            <div style={{ ...styles.progressFill, width: `${((phase + 1) / PHASES.length) * 100}%` }} />
                        </div>
                    </div>
                )}

                {state === 'ACTIVE' && caseData && (
                    <div style={styles.activeSection} className="fade-in">
                        <div style={styles.activeHeader}>
                            <span style={styles.siren}>🚨</span>
                            <h2 style={styles.activeTitle}>Help is on the way!</h2>
                            <p style={styles.caseId}>Case #{caseData.caseId}</p>
                        </div>
                        <div style={styles.infoGrid}>
                            <InfoCard icon="🏥" label="Hospital" value={caseData.assignedHospitalName} />
                            <InfoCard icon="🚑" label="Ambulance" value={caseData.ambulanceVehicleNumber} />
                            <InfoCard icon="👨‍✈️" label="Driver" value={caseData.driverName} />
                            <InfoCard icon="📞" label="Driver Phone" value={caseData.driverPhone} />
                            <InfoCard icon="📍" label="Distance" value={`${caseData.distanceKm?.toFixed(1)} km`} />
                            <InfoCard icon="⏱️" label="ETA" value={`~${Math.round(caseData.estimatedEtaMinutes)} min`} />
                        </div>
                        <div style={styles.actionRow}>
                            <button onClick={goTracking} style={styles.trackBtn}>📍 Live Track</button>
                            <button onClick={handleCancel} style={styles.cancelBtn}>✕ Cancel SOS</button>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
        .sos-pulse { animation: sosPulse 2s infinite; }
        @keyframes sosPulse {
          0%   { box-shadow: 0 0 0 0 rgba(230,57,70,0.8); }
          70%  { box-shadow: 0 0 0 50px rgba(230,57,70,0); }
          100% { box-shadow: 0 0 0 0 rgba(230,57,70,0); }
        }
      `}</style>
        </div>
    );
}

const InfoCard = ({ icon, label, value }) => (
    <div style={styles.infoCard}>
        <span style={styles.infoIcon}>{icon}</span>
        <span style={styles.infoLabel}>{label}</span>
        <span style={styles.infoValue}>{value || '—'}</span>
    </div>
);

const styles = {
    page: { minHeight: '100vh', background: '#0a0a0f', display: 'flex', flexDirection: 'column' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
    logoRow: { display: 'flex', alignItems: 'center', gap: 10 },
    logoEmoji: { fontSize: 26 },
    logoText: { fontSize: 20, fontWeight: 900, background: 'linear-gradient(135deg,#e63946,#ff6b6b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
    userRow: { display: 'flex', alignItems: 'center', gap: 16 },
    userName: { color: '#888', fontSize: 14 },
    logoutBtn: { padding: '7px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ccc', fontSize: 13 },
    content: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 },

    // IDLE
    idleSection: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 },
    instruction: { color: '#888', fontSize: 16, textAlign: 'center', maxWidth: 320 },
    sosBtn: { width: 220, height: 220, borderRadius: '50%', background: 'linear-gradient(135deg, #e63946 0%, #9d0208 100%)', border: '6px solid rgba(230,57,70,0.4)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', gap: 4, transition: 'transform 0.1s', userSelect: 'none' },
    sosBtnIcon: { fontSize: 44 },
    sosBtnText: { fontSize: 38, fontWeight: 900, color: '#fff', letterSpacing: 4 },
    sosBtnSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)', letterSpacing: 1 },
    warning: { color: '#555', fontSize: 12, textAlign: 'center' },

    // LOADING / TRIGGERING
    statusSection: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 },
    spinner: { width: 70, height: 70, borderRadius: '50%', border: '4px solid rgba(230,57,70,0.2)', borderTop: '4px solid #e63946', animation: 'spin 0.9s linear infinite' },
    phaseRing: { width: 100, height: 100, borderRadius: '50%', background: 'rgba(230,57,70,0.12)', border: '3px solid rgba(230,57,70,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    phaseEmoji: { fontSize: 44 },
    statusText: { color: '#ccc', fontSize: 18, fontWeight: 500 },
    progressBar: { width: 260, height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 6, overflow: 'hidden' },
    progressFill: { height: '100%', background: 'linear-gradient(90deg,#e63946,#ff6b6b)', borderRadius: 6, transition: 'width 0.7s ease' },

    // ACTIVE
    activeSection: { maxWidth: 540, width: '100%', display: 'flex', flexDirection: 'column', gap: 24 },
    activeHeader: { textAlign: 'center' },
    siren: { fontSize: 52, display: 'block', marginBottom: 8 },
    activeTitle: { fontSize: 26, fontWeight: 800, color: '#e63946', marginBottom: 4 },
    caseId: { color: '#888', fontSize: 14 },
    infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
    infoCard: { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 4 },
    infoIcon: { fontSize: 20 },
    infoLabel: { fontSize: 11, color: '#666', textTransform: 'uppercase', letterSpacing: 0.5 },
    infoValue: { fontSize: 15, fontWeight: 600, color: '#f1f1f1' },
    actionRow: { display: 'flex', gap: 12 },
    trackBtn: { flex: 1, padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,#2ec4b6,#1a8a84)', color: '#fff', fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer' },
    cancelBtn: { flex: 1, padding: '14px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#888', fontWeight: 600, fontSize: 15, cursor: 'pointer' },
};
