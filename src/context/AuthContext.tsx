import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../api/api';

type AuthContextType = {
  isLoggedIn: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  // On app start: check if token exists (like checking localStorage in web)
  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync('userToken');
      setIsLoggedIn(!!token);
      setLoading(false);
    })();
  }, []);

  const login = async (username: string, password: string) => {
    const res = await api.post('/login', { username, password });
    await SecureStore.setItemAsync('userToken', res.data.token);
    setIsLoggedIn(true);
  };

  const logout = async () => {
    try {
      await api.post('/logout'); // call API to invalidate (optional)
    } catch {}
    await SecureStore.deleteItemAsync('userToken');
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};