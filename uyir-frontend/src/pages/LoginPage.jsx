// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../api/authApi';

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await loginUser(form);
            login(res.data);
            toast.success(`Welcome back, ${res.data.fullName}!`);
            // Role-based redirect
            const role = res.data.role;
            if (role === 'ROLE_PATIENT') navigate('/sos');
            else navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Login failed. Check credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            {/* Left branding panel */}
            <div style={styles.brand}>
                <div style={styles.brandInner}>
                    <div style={styles.logo}>🚑</div>
                    <h1 style={styles.brandTitle}>UYIR</h1>
                    <p style={styles.brandSub}>Rapid Emergency Medical Response System</p>
                    <div style={styles.stats}>
                        {[['&lt; 5s', 'SOS Response'], ['24/7', 'Active Coverage'], ['100%', 'Secure']]
                            .map(([val, lbl]) => (
                                <div key={lbl} style={styles.statBox}>
                                    <span style={styles.statVal} dangerouslySetInnerHTML={{ __html: val }} />
                                    <span style={styles.statLbl}>{lbl}</span>
                                </div>
                            ))}
                    </div>
                </div>
            </div>

            {/* Right form panel */}
            <div style={styles.formPanel}>
                <div style={styles.formCard} className="glass fade-in">
                    <h2 style={styles.formTitle}>Sign In</h2>
                    <p style={styles.formSub}>Access your emergency dashboard</p>

                    <form onSubmit={handleSubmit} style={styles.form}>
                        <label style={styles.label}>Email Address</label>
                        <input
                            name="email" type="email" placeholder="name@example.com"
                            value={form.email} onChange={handleChange} required style={styles.input}
                        />

                        <label style={styles.label}>Password</label>
                        <input
                            name="password" type="password" placeholder="••••••••"
                            value={form.password} onChange={handleChange} required style={styles.input}
                        />

                        <button type="submit" style={styles.btn} disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign In →'}
                        </button>
                    </form>

                    <p style={styles.footer}>
                        Don't have an account?{' '}
                        <Link to="/register" style={{ color: '#e63946', fontWeight: 600 }}>
                            Register now
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: { display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' },
    brand: { flex: 1, background: 'linear-gradient(135deg, #0a0a0f 0%, #1a0510 50%, #12021a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', borderRight: '1px solid rgba(230,57,70,0.15)' },
    brandInner: { textAlign: 'center', maxWidth: 360 },
    logo: { fontSize: 72, marginBottom: 16, filter: 'drop-shadow(0 0 30px rgba(230,57,70,0.6))' },
    brandTitle: { fontSize: 52, fontWeight: 900, background: 'linear-gradient(135deg, #e63946, #ff6b6b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 },
    brandSub: { color: '#888', fontSize: 15, lineHeight: 1.6, marginBottom: 40 },
    stats: { display: 'flex', gap: 16, justifyContent: 'center' },
    statBox: { background: 'rgba(230,57,70,0.08)', border: '1px solid rgba(230,57,70,0.2)', borderRadius: 12, padding: '14px 20px', textAlign: 'center' },
    statVal: { display: 'block', fontSize: 22, fontWeight: 800, color: '#e63946' },
    statLbl: { fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: 1 },
    formPanel: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, background: '#0a0a0f' },
    formCard: { width: '100%', maxWidth: 420, padding: '40px 36px' },
    formTitle: { fontSize: 28, fontWeight: 800, marginBottom: 6 },
    formSub: { color: '#888', fontSize: 14, marginBottom: 28 },
    form: { display: 'flex', flexDirection: 'column', gap: 14 },
    label: { fontSize: 13, fontWeight: 600, color: '#ccc', marginBottom: 4 },
    input: { padding: '13px 16px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: '#f1f1f1', fontSize: 14, width: '100%' },
    btn: { marginTop: 8, padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg, #e63946, #c1121f)', color: '#fff', fontSize: 15, fontWeight: 700, border: 'none', cursor: 'pointer', transition: 'opacity 0.2s' },
    footer: { marginTop: 24, textAlign: 'center', fontSize: 14, color: '#888' },
};
