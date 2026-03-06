'use client';

import AuthForm from '@/components/AuthForm';
import Link from 'next/link';

export default function LoginPage() {
    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-brand">
                    <div className="auth-brand-logo">Lx</div>
                    <h1>Welcome back</h1>
                    <p>Sign in to your LxSeven account</p>
                </div>

                <div className="auth-card">
                    <AuthForm mode="login" />
                </div>

                <div className="auth-footer">
                    Don&apos;t have an account?{' '}
                    <Link href="/signup">Create one</Link>
                </div>
            </div>
        </div>
    );
}
