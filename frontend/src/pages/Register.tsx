import React, { useState } from 'react';
import { userApi } from '../api';
import { useNavigate, Link } from 'react-router-dom';

export const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await userApi.post('/auth/register', { email, password, full_name: fullName });
            navigate('/login');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Registration failed');
        }
    };

    return (
        <div className="card" style={{ maxWidth: 560, margin: '0 auto' }}>
            <div className="cardInner">
                <div className="pageTitle">Create your account</div>
                <div className="muted" style={{ marginBottom: 14 }}>Register to checkout and track orders.</div>

                {error && <div className="alert alertError" style={{ marginBottom: 12 }}>{error}</div>}

                <form onSubmit={handleSubmit} className="grid" style={{ gap: 12 }}>
                    <div className="field">
                        <div className="label">Full name</div>
                        <input className="input" type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Jane Doe" />
                    </div>
                    <div className="field">
                        <div className="label">Email</div>
                        <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>
                    <div className="field">
                        <div className="label">Password</div>
                        <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                    </div>
                    <button type="submit" className="button buttonPrimary buttonWide">Create account</button>
                </form>

                <div className="muted" style={{ marginTop: 12, textAlign: 'center' }}>
                    Already have an account? <Link to="/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
};
