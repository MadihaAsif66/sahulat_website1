import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/endpoints';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [providerProfile, setProviderProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem('sahulat_token');
    if (!token) {
      setUser(null);
      setProviderProfile(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await authApi.me();
      setUser(data.user);
      setProviderProfile(data.providerProfile || null);
    } catch {
      localStorage.removeItem('sahulat_token');
      setUser(null);
      setProviderProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();

    const handleUnauthorized = () => {
      setUser(null);
      setProviderProfile(null);
    };
    window.addEventListener('sahulat:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('sahulat:unauthorized', handleUnauthorized);
  }, [loadSession]);

  const login = async (credentials) => {
    const { data } = await authApi.login(credentials);
    localStorage.setItem('sahulat_token', data.token);
    setUser(data.user);
    setProviderProfile(data.providerProfile || null);
    return data;
  };

  const register = async (payload) => {
    const { data } = await authApi.register(payload);
    localStorage.setItem('sahulat_token', data.token);
    setUser(data.user);
    setProviderProfile(data.providerProfile || null);
    return data;
  };

  const logout = async () => {
    try {
      if (localStorage.getItem('sahulat_token')) {
        await authApi.logout();
      }
    } catch {
      // Clear local session regardless
    } finally {
      localStorage.removeItem('sahulat_token');
      setUser(null);
      setProviderProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        providerProfile,
        setUser,
        setProviderProfile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser: loadSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
