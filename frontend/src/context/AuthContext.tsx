import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { userApi } from '../api';

interface AuthContextType {
    token: string | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    user: any | null;
    login: (token: string) => void;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [user, setUser] = useState<any | null>(null);

    const logout = useCallback(() => {
        setToken(null);
    }, []);

    const refreshUser = useCallback(async () => {
        const currentToken = localStorage.getItem('token');
        if (!currentToken) return;
        try {
            const res = await userApi.get('/users/me');
            setUser(res.data);
        } catch (e) {
            console.error(e);
            logout();
        }
    }, [logout]);

    useEffect(() => {
        if (token) {
            localStorage.setItem('token', token);
            refreshUser();
        } else {
            localStorage.removeItem('token');
            setUser(null);
        }
    }, [token, refreshUser]);

    const login = (newToken: string) => {
        setToken(newToken);
    };

    return (
        <AuthContext.Provider value={{ token, user, login, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};
