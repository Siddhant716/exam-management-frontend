import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

// Provides authentication state (token, user) and actions (login, register, logout)
// to the entire React app via context.

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem('token', token); else localStorage.removeItem('token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user)); else localStorage.removeItem('user');
  }, [user]);

  /**
   * Login with email/password. Stores JWT and user in localStorage.
   */
  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  /**
   * Register a new user. Does not auto-login; requires explicit login afterward.
   */
  const register = async (payload) => {
    const { data } = await api.post('/api/auth/register', payload);
    // Do not auto-login after registration; require explicit login
    return data;
  };

  /** Clears auth state and localStorage. */
  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ token, user, isAuthenticated: Boolean(token), login, register, logout }), [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}



