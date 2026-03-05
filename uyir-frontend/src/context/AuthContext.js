// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('uyir_token');
        const storedUser = localStorage.getItem('uyir_user');
        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = (authResponse) => {
        localStorage.setItem('uyir_token', authResponse.token);
        localStorage.setItem('uyir_user', JSON.stringify({
            fullName: authResponse.fullName,
            email: authResponse.email,
            role: authResponse.role,
        }));
        setToken(authResponse.token);
        setUser({ fullName: authResponse.fullName, email: authResponse.email, role: authResponse.role });
    };

    const logout = () => {
        localStorage.removeItem('uyir_token');
        localStorage.removeItem('uyir_user');
        setToken(null);
        setUser(null);
    };

    const isRole = (role) => user?.role === role;

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading, isRole }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
