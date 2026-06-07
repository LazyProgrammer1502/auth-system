import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../api/services';
import { setAccessToken, clearAccessToken } from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true); // checking auth on mount

  // On mount — try to silently refresh (httpOnly cookie is sent automatically)
  // This keeps the user logged in across page refreshes
  useEffect(() => {
    const tryRefresh = async () => {
      try {
        const { data } = await authService.refresh();
        setAccessToken(data.accessToken);
        setUser(data.user);
      } catch {
        // No valid refresh token — user is not logged in
        clearAccessToken();
      } finally {
        setLoading(false);
      }
    };
    tryRefresh();
  }, []);

  const login = async (email, password) => {
    const { data } = await authService.login({ email, password });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const { data } = await authService.register({ name, email, password });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try { await authService.logout(); } catch { /* ignore */ }
    clearAccessToken();
    setUser(null);
  };

  const updateUser = (patch) => setUser(u => ({ ...u, ...patch }));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth outside AuthProvider');
  return ctx;
};
