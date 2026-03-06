'use client';

import AuthForm from '@/components/AuthForm';
import Link from 'next/link';

export default function SignupPage() {
    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-brand">
                    <div className="auth-brand-logo">Lx</div>
                    <h1>Create your account</h1>
                    <p>Join your team on LxSeven</p>
                </div>

                <div className="auth-card">
                    <AuthForm mode="signup" />
                </div>

                <div className="auth-footer">
                    Already have an account?{' '}
                    <Link href="/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
}
