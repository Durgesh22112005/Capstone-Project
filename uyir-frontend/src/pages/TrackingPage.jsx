// src/pages/TrackingPage.jsx  — UPDATED with STOMP via useWebSocket hook
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getCaseStatus } from '../api/sosApi';
import { toast } from 'react-toastify';
import useWebSocket from '../hooks/useWebSocket';

// Fix Leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const ambIcon = L.divIcon({ html: '🚑', className: '', iconSize: [36, 36] });
const patientIcon = L.divIcon({ html: '🔴', className: '', iconSize: [24, 24] });
const hospitalIcon = L.divIcon({ html: '🏥', className: '', iconSize: [32, 32] });

const STATUS_STEPS = [
    'SOS_TRIGGERED', 'AMBULANCE_ASSIGNED', 'EN_ROUTE',
    'PATIENT_PICKED', 'HOSPITAL_REACHED', 'CASE_CLOSED'
];

// Auto-pans map when ambulance moves
function MapPan({ center }) {
    const map = useMap();
    useEffect(() => { if (center) map.panTo(center, { animate: true }); }, [center, map]);
    return null;
}

export default function TrackingPage() {
    const { caseId } = useParams();
    const navigate = useNavigate();

    const [caseData, setCaseData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [ambPos, setAmbPos] = useState(null);  // [lat, lng]
    const [status, setStatus] = useState('SOS_TRIGGERED');

    // ── STOMP subscription ──────────────────────────────────────
    const { connected, lastMessage, error } = useWebSocket(
        `/topic/tracking/${caseId}`
    );

    // Initial REST fetch for case data
    useEffect(() => {
        getCaseStatus(caseId)
            .then(res => { setCaseData(res.data); setStatus(res.data.status); })
            .catch(() => { toast.error('Case not found.'); navigate('/sos'); })
            .finally(() => setLoading(false));
    }, [caseId, navigate]);

    // Handle incoming STOMP messages
    useEffect(() => {
        if (!lastMessage) return;
        const msg = lastMessage;

        // 1. Update case status
        if (msg.status) {
            setStatus(msg.status);
            setCaseData(prev => prev ? { ...prev, status: msg.status, etaMinutes: msg.etaMinutes ?? prev.etaMinutes } : prev);
            if (msg.status === 'CASE_CLOSED') toast.success('✅ Case closed. Patient reached hospital.');
            if (msg.status === 'PATIENT_PICKED') toast.info('🚑 Patient picked up. En route to hospital.');
        }

        // 2. Update live ambulance position
        if (msg.ambulanceLat && msg.ambulanceLng) {
            setAmbPos([msg.ambulanceLat, msg.ambulanceLng]);
        }
    }, [lastMessage]);

    if (loading) return <div style={styles.loader}>Loading tracking data...</div>;

    const currentStep = STATUS_STEPS.indexOf(status);
    const patientCenter = caseData
        ? [Number(caseData.patientLatitude ?? 13.0827), Number(caseData.patientLongitude ?? 80.2707)]
        : [13.0827, 80.2707];

    const mapCenter = ambPos ?? patientCenter;

    const wsLabel = connected ? '🟢 Live' : error ? '🔴 Offline' : '🟡 Connecting…';

    return (
        <div style={styles.page}>
            {/* Header */}
            <div style={styles.header}>
                <button onClick={() => navigate('/sos')} style={styles.backBtn}>← Back</button>
                <div style={styles.titleBlock}>
                    <h1 style={styles.title}>Live Tracking</h1>
                    <span style={styles.caseLabel}>Case #{caseId}</span>
                    <StatusChip status={status} />
                </div>
                <div style={styles.wsChip}>{wsLabel}</div>
            </div>

            <div style={styles.body}>
                {/* ── MAP ─────────────────────────────────── */}
                <div style={styles.mapWrapper}>
                    <MapContainer center={mapCenter} zoom={14} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                            attribution="&copy; OpenStreetMap"
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {/* Patient marker (static) */}
                        <Marker position={patientCenter} icon={patientIcon}>
                            <Popup><strong>Patient Location</strong></Popup>
                        </Marker>

                        {/* Hospital marker */}
                        {caseData?.hospitalLatitude && (
                            <Marker
                                position={[Number(caseData.hospitalLatitude), Number(caseData.hospitalLongitude)]}
                                icon={hospitalIcon}>
                                <Popup><strong>{caseData.assignedHospitalName}</strong></Popup>
                            </Marker>
                        )}

                        {/* Live ambulance marker */}
                        {ambPos && (
                            <>
                                <Marker position={ambPos} icon={ambIcon}>
                                    <Popup>🚑 Ambulance – {caseData?.driverName}</Popup>
                                </Marker>
                                {/* Route line: ambulance → patient */}
                                <Polyline
                                    positions={[ambPos, patientCenter]}
                                    color="#e63946" weight={3} dashArray="8,6"
                                />
                                <MapPan center={ambPos} />
                            </>
                        )}
                    </MapContainer>
                </div>

                {/* ── SIDE PANEL ──────────────────────────── */}
                <div style={styles.panel}>
                    {/* Progress stepper */}
                    <div style={styles.card} className="glass">
                        <h3 style={styles.sectionTitle}>Emergency Progress</h3>
                        <div style={styles.stepper}>
                            {STATUS_STEPS.map((step, i) => (
                                <div key={step} style={styles.stepRow}>
                                    <div style={{
                                        ...styles.stepDot,
                                        background: i < currentStep ? '#e63946' : i === currentStep ? '#ff6b6b' : 'rgba(255,255,255,0.08)',
                                        border: i === currentStep ? '3px solid rgba(255,107,107,0.5)' : 'none',
                                    }}>
                                        {i < currentStep ? '✓' : i + 1}
                                    </div>
                                    {i < STATUS_STEPS.length - 1 && (
                                        <div style={{ ...styles.stepConnector, background: i < currentStep ? '#e63946' : 'rgba(255,255,255,0.06)' }} />
                                    )}
                                    <span style={{ ...styles.stepLabel, color: i <= currentStep ? '#f1f1f1' : '#444' }}>
                                        {step.replace(/_/g, ' ')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Case details */}
                    <div style={styles.card} className="glass">
                        <h3 style={styles.sectionTitle}>Dispatch Details</h3>
                        {[
                            ['🏥', 'Hospital', caseData?.assignedHospitalName],
                            ['🚑', 'Ambulance', caseData?.ambulanceVehicleNumber],
                            ['👨‍✈️', 'Driver', caseData?.driverName],
                            ['📞', 'Driver Phone', caseData?.driverPhone],
                            ['⏱️', 'ETA', lastMessage?.etaMinutes ? `~${lastMessage.etaMinutes} min` : `~${Math.round(caseData?.estimatedEtaMinutes ?? 0)} min`],
                        ].map(([icon, lbl, val]) => (
                            <div key={lbl} style={styles.detailRow}>
                                <span style={styles.detailIcon}>{icon}</span>
                                <span style={styles.detailLabel}>{lbl}</span>
                                <span style={styles.detailValue}>{val || '—'}</span>
                            </div>
                        ))}
                    </div>

                    {/* Call buttons */}
                    <button style={styles.callBtn} onClick={() => window.open(`tel:${caseData?.driverPhone}`)}>
                        📞 Call Driver
                    </button>
                    <button style={styles.emergencyBtn} onClick={() => window.open('tel:108')}>
                        🆘 Call 108 (National Ambulance)
                    </button>
                </div>
            </div>
        </div>
    );
}

const StatusChip = ({ status }) => {
    const colors = { CASE_CLOSED: '#2ec4b6', CANCELLED: '#555', SOS_TRIGGERED: '#e63946' };
    const color = colors[status] || '#f9c74f';
    return (
        <span style={{
            fontSize: 11, background: `${color}18`, color, border: `1px solid ${color}40`,
            padding: '3px 10px', borderRadius: 6, fontWeight: 700
        }}>
            {status?.replace(/_/g, ' ')}
        </span>
    );
};

const styles = {
    page: { height: '100vh', display: 'flex', flexDirection: 'column', background: '#0a0a0f', overflow: 'hidden' },
    loader: { height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f', color: '#888', fontSize: 18 },
    header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0, gap: 12 },
    backBtn: { padding: '8px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#ccc', fontSize: 13, cursor: 'pointer' },
    titleBlock: { display: 'flex', alignItems: 'center', gap: 10, flex: 1 },
    title: { fontSize: 17, fontWeight: 800 },
    caseLabel: { fontSize: 12, color: '#555', background: 'rgba(230,57,70,0.08)', border: '1px solid rgba(230,57,70,0.2)', padding: '3px 9px', borderRadius: 6 },
    wsChip: { fontSize: 13, fontWeight: 600, color: '#888' },
    body: { flex: 1, display: 'flex', overflow: 'hidden' },
    mapWrapper: { flex: 1, overflow: 'hidden' },
    panel: { width: 310, padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, borderLeft: '1px solid rgba(255,255,255,0.06)' },
    card: { padding: 16 },
    sectionTitle: { fontSize: 11, fontWeight: 700, color: '#555', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 14 },
    stepper: { display: 'flex', flexDirection: 'column', gap: 0 },
    stepRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 },
    stepDot: { width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff', flexShrink: 0 },
    stepConnector: { display: 'none' }, // vertical line handled via gap
    stepLabel: { fontSize: 12, lineHeight: 1.3 },
    detailRow: { display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 10, borderBottom: '1px solid rgba(255,255,255,0.04)', marginBottom: 8 },
    detailIcon: { fontSize: 16, minWidth: 22 },
    detailLabel: { fontSize: 11, color: '#555', flex: 1 },
    detailValue: { fontSize: 13, fontWeight: 600, color: '#f1f1f1' },
    callBtn: { padding: '12px', borderRadius: 10, background: 'linear-gradient(135deg,#2ec4b6,#1a8a84)', color: '#fff', fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer' },
    emergencyBtn: { padding: '12px', borderRadius: 10, background: 'rgba(230,57,70,0.1)', border: '1px solid rgba(230,57,70,0.3)', color: '#e63946', fontWeight: 700, fontSize: 14, cursor: 'pointer' },
};
