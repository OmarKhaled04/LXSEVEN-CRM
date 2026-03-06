'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function AuthForm({ mode = 'login' }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const { signIn, signUp } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            if (mode === 'login') {
                const { error: err } = await signIn(email, password);
                if (err) {
                    setError(err.message);
                } else {
                    window.location.href = '/dashboard';
                }
            } else {
                if (!fullName.trim()) {
                    setError('Full name is required');
                    setLoading(false);
                    return;
                }
                const { error: err } = await signUp(email, password, fullName);
                if (err) {
                    setError(err.message);
                } else {
                    setSuccess('Account created! You can now sign in.');
                }
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        }

        setLoading(false);
    };

    return (
        <form className="auth-form" onSubmit={handleSubmit}>
            {error && <div className="auth-error">{error}</div>}
            {success && (
                <div style={{
                    padding: '12px 16px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    borderRadius: 'var(--radius-md)',
                    color: '#10B981',
                    fontSize: '13px',
                }}>
                    {success}
                </div>
            )}

            {mode === 'signup' && (
                <div className="input-group">
                    <label className="input-label" htmlFor="fullName">Full Name</label>
                    <input
                        id="fullName"
                        type="text"
                        className="input"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                    />
                </div>
            )}

            <div className="input-group">
                <label className="input-label" htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    className="input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
            </div>

            <div className="input-group">
                <label className="input-label" htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    className="input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                />
            </div>

            <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={loading}
                style={{ width: '100%', marginTop: '8px' }}
            >
                {loading ? (
                    <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                ) : mode === 'login' ? (
                    'Sign In'
                ) : (
                    'Create Account'
                )}
            </button>
        </form>
    );
}
