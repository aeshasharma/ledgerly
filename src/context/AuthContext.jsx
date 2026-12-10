import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setStoredToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authConfig, setAuthConfig] = useState({
    googleConfigured: false,
    devGoogleSimulator: true,
  });
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    try {
      const [cfg, me] = await Promise.allSettled([
        apiRequest('/api/auth/config'),
        apiRequest('/api/auth/me'),
      ]);
      if (cfg.status === 'fulfilled') {
        setAuthConfig(cfg.value);
      }
      if (me.status === 'fulfilled' && me.value.user) {
        setUser(me.value.user);
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
    const params = new URLSearchParams(window.location.search);
    if (params.get('google_oauth') === 'success') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [loadSession]);

  const login = async (credentials) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const devGoogleSignIn = async (payload) => {
    const data = await apiRequest('/api/auth/google/dev-signin', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async (updates) => {
    const data = await apiRequest('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network error
    }
    setStoredToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authConfig,
        loading,
        login,
        register,
        devGoogleSignIn,
        updateProfile,
        logout,
        refreshSession: loadSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
