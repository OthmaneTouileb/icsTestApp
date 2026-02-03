import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api';
import { useNavigate, Link } from 'react-router-dom';

export const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await userApi.post('/auth/login', { email, password });
            login(res.data.access_token);
            navigate('/');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Login failed');
        }
    };

    return (
        <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
            <div className="cardInner">
                <div className="pageTitle">Welcome back</div>
                <div className="muted" style={{ marginBottom: 14 }}>Sign in to view your cart and orders.</div>

                {error && <div className="alert alertError" style={{ marginBottom: 12 }}>{error}</div>}

                <form onSubmit={handleSubmit} className="grid" style={{ gap: 12 }}>
                    <div className="field">
                        <div className="label">Email</div>
                        <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>
                    <div className="field">
                        <div className="label">Password</div>
                        <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                    </div>
                    <button type="submit" className="button buttonPrimary buttonWide">Sign in</button>
                </form>

                <div className="muted" style={{ marginTop: 12, textAlign: 'center' }}>
                    Don&apos;t have an account? <Link to="/register">Create one</Link>
                </div>
            </div>
        </div>
    );
};
