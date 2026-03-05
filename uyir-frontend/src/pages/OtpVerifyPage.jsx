// src/pages/OtpVerifyPage.jsx
import React, { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { verifyOtp, resendOtp } from '../api/authApi';

export default function OtpVerifyPage() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const email = state?.email || '';

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const inputRefs = useRef([]);

    const handleChange = (value, index) => {
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);
        if (value && index < 5) inputRefs.current[index + 1]?.focus();
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0)
            inputRefs.current[index - 1]?.focus();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const otpString = otp.join('');
        if (otpString.length < 6) { toast.error('Enter all 6 digits'); return; }
        setLoading(true);
        try {
            await verifyOtp({ email, otp: otpString });
            toast.success('Account verified! You can now login.');
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Invalid OTP. Try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        try {
            await resendOtp(email);
            toast.info('New OTP sent to your email.');
        } catch (err) {
            toast.error('Failed to resend OTP.');
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card} className="glass fade-in">
                <div style={styles.icon}>📩</div>
                <h2 style={styles.title}>Verify Your Account</h2>
                <p style={styles.sub}>
                    A 6-digit OTP has been sent to<br />
                    <strong style={{ color: '#e63946' }}>{email}</strong>
                </p>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.otpRow}>
                        {otp.map((digit, i) => (
                            <input
                                key={i}
                                ref={(el) => (inputRefs.current[i] = el)}
                                type="text" inputMode="numeric"
                                maxLength={1} value={digit}
                                onChange={(e) => handleChange(e.target.value, i)}
                                onKeyDown={(e) => handleKeyDown(e, i)}
                                style={styles.otpBox}
                            />
                        ))}
                    </div>

                    <button type="submit" style={styles.btn} disabled={loading}>
                        {loading ? 'Verifying...' : 'Verify Account'}
                    </button>
                </form>

                <button onClick={handleResend} style={styles.resendBtn}>
                    Didn't receive? Resend OTP
                </button>
            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f' },
    card: { width: '100%', maxWidth: 400, padding: '44px 36px', textAlign: 'center' },
    icon: { fontSize: 52, marginBottom: 12 },
    title: { fontSize: 24, fontWeight: 800, marginBottom: 8 },
    sub: { color: '#888', fontSize: 14, lineHeight: 1.8, marginBottom: 32 },
    form: { display: 'flex', flexDirection: 'column', gap: 20 },
    otpRow: { display: 'flex', gap: 10, justifyContent: 'center' },
    otpBox: { width: 50, height: 58, textAlign: 'center', fontSize: 22, fontWeight: 700, borderRadius: 12, border: '2px solid rgba(230,57,70,0.4)', background: 'rgba(230,57,70,0.06)', color: '#f1f1f1' },
    btn: { padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg, #e63946, #c1121f)', color: '#fff', fontSize: 15, fontWeight: 700, border: 'none', cursor: 'pointer' },
    resendBtn: { marginTop: 16, background: 'none', border: 'none', color: '#888', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' },
};
