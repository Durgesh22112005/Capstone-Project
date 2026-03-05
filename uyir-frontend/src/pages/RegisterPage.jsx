// src/pages/RegisterPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { registerUser } from '../api/authApi';

const ROLES = ['USER', 'DOCTOR', 'AMBULANCE', 'ADMIN'];

export default function RegisterPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        fullName: '', email: '', phone: '', password: '',
        role: 'USER', emergencyContactName: '', emergencyContactPhone: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await registerUser(form);
            toast.success('OTP sent to your email. Please verify your account.');
            navigate('/verify-otp', { state: { email: form.email } });
        } catch (err) {
            const errData = err.response?.data;
            if (typeof errData === 'object') {
                Object.values(errData).forEach(msg => toast.error(msg));
            } else {
                toast.error(errData?.error || 'Registration failed.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card} className="glass fade-in">
                <div style={styles.header}>
                    <span style={styles.emoji}>🚑</span>
                    <h2 style={styles.title}>Create Account</h2>
                    <p style={styles.sub}>Join UYIR Emergency Response Network</p>
                </div>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.row}>
                        <Field label="Full Name" name="fullName" type="text" placeholder="Ravi Kumar" form={form} onChange={handleChange} />
                        <Field label="Email Address" name="email" type="email" placeholder="ravi@email.com" form={form} onChange={handleChange} />
                    </div>
                    <div style={styles.row}>
                        <Field label="Phone Number" name="phone" type="tel" placeholder="9876543210" form={form} onChange={handleChange} />
                        <Field label="Password" name="password" type="password" placeholder="Min 8 characters" form={form} onChange={handleChange} />
                    </div>

                    <label style={styles.label}>Role</label>
                    <select name="role" value={form.role} onChange={handleChange} style={styles.select}>
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>

                    <p style={styles.sectionLabel}>Emergency Contact (optional, for USER role)</p>
                    <div style={styles.row}>
                        <Field label="Contact Name" name="emergencyContactName" type="text" placeholder="Family member" form={form} onChange={handleChange} required={false} />
                        <Field label="Contact Phone" name="emergencyContactPhone" type="tel" placeholder="9876543211" form={form} onChange={handleChange} required={false} />
                    </div>

                    <button type="submit" style={styles.btn} disabled={loading}>
                        {loading ? 'Registering...' : 'Create Account & Send OTP'}
                    </button>
                </form>

                <p style={styles.footer}>
                    Already registered? <Link to="/login" style={{ color: '#e63946', fontWeight: 600 }}>Sign In</Link>
                </p>
            </div>
        </div>
    );
}

const Field = ({ label, name, type = 'text', placeholder, form, onChange, required = true }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
        <label style={styles.label}>{label}</label>
        <input
            name={name} type={type} placeholder={placeholder}
            value={form[name]} onChange={onChange}
            required={required}
            style={styles.input}
        />
    </div>
);

const styles = {
    page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f', padding: 24 },
    card: { width: '100%', maxWidth: 680, padding: '40px 36px' },
    header: { textAlign: 'center', marginBottom: 28 },
    emoji: { fontSize: 44 },
    title: { fontSize: 26, fontWeight: 800, marginTop: 8 },
    sub: { color: '#888', fontSize: 14, marginTop: 4 },
    form: { display: 'flex', flexDirection: 'column', gap: 16 },
    row: { display: 'flex', gap: 16, flexWrap: 'wrap' },
    label: { fontSize: 12, fontWeight: 600, color: '#bbb', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { padding: '12px 14px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: '#f1f1f1', fontSize: 14 },
    select: { padding: '12px 14px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)', color: '#f1f1f1', fontSize: 14 },
    sectionLabel: { fontSize: 11, color: '#555', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 },
    btn: { padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg, #e63946, #c1121f)', color: '#fff', fontSize: 15, fontWeight: 700, border: 'none', cursor: 'pointer', marginTop: 8 },
    footer: { marginTop: 20, textAlign: 'center', fontSize: 14, color: '#888' },
};
