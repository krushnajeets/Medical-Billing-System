import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, getToken, setToken, getCurrentUserFromStorage, setCurrentUserInStorage } from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getCurrentUserFromStorage());
  const [token, setAuthToken] = useState(getToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifyUser() {
      const storedToken = getToken();
      if (storedToken) {
        try {
          const res = await api.getMe();
          if (res.success && res.user) {
            setUser(res.user);
            setCurrentUserInStorage(res.user);
          }
        } catch (err) {
          console.warn('Session verification error:', err.message);
          // Don't log out automatically if offline, use stored user
        }
      }
      setLoading(false);
    }
    verifyUser();
  }, []);

  const login = async (username, password) => {
    const res = await api.login(username, password);
    if (res.success) {
      setAuthToken(res.token);
      setToken(res.token);
      setUser(res.user);
      setCurrentUserInStorage(res.user);
      return res.user;
    }
    throw new Error(res.error || 'Login failed');
  };

  const logout = () => {
    setAuthToken('');
    setToken('');
    setUser(null);
    setCurrentUserInStorage(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
