import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/endpoints';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await authApi.me();
      setUser(data.data.user);
    } catch (_err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const onUnauthorized = () => setUser(null);
    window.addEventListener('pulsefit:unauthorized', onUnauthorized);
    return () => window.removeEventListener('pulsefit:unauthorized', onUnauthorized);
  }, [refresh]);

  const login = useCallback(async (identifier, password) => {
    const { data } = await authApi.login({ identifier, password });
    setUser(data.data.user);
    return data.data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await authApi.register(payload);
    // Registration returns a verification challenge, not a session.
    return data.data;
  }, []);

  const verifyEmail = useCallback(async (email, code) => {
    const { data } = await authApi.verifyEmail({ email, code });
    setUser(data.data.user);
    return data.data.user;
  }, []);

  const resetPassword = useCallback(async (payload) => {
    const { data } = await authApi.resetPassword(payload);
    setUser(data.data.user);
    return data.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (_err) {
      /* ignore */
    }
    setUser(null);
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser((current) => (typeof nextUser === 'function' ? nextUser(current) : nextUser));
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, verifyEmail, resetPassword, logout, refresh, updateUser, setUser }),
    [user, loading, login, register, verifyEmail, resetPassword, logout, refresh, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
