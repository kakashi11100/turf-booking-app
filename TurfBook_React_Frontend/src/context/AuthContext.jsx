import { createContext, useContext, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import { extractToken } from '../utils/normalizers.js';

const AuthContext = createContext(null);
const STORAGE_KEY = 'turfbook_admin_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY) || '');

  async function login(username, password) {
    const response = await api.adminLogin({ username, password });
    const nextToken = extractToken(response);

    if (!nextToken) {
      throw new Error('The login response did not contain a JWT access token.');
    }

    localStorage.setItem(STORAGE_KEY, nextToken);
    setToken(nextToken);
    return response;
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setToken('');
  }

  const value = useMemo(
    () => ({ token, isAuthenticated: Boolean(token), login, logout }),
    [token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
