import { createContext, useContext, useEffect, useState } from 'react';
import { api, detectBackendMode, getStoredAuth, setStoredAuth } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const stored = getStoredAuth();
  const [user, setUser] = useState(stored.user);
  const [token, setToken] = useState(stored.token);
  const [mode, setMode] = useState('checking');

  useEffect(() => {
    detectBackendMode().then((detected) => setMode(detected));
  }, []);

  async function login(email, password) {
    const data = await api.login(email, password);
    setToken(data.token);
    setUser(data.user);
    setStoredAuth(data.token, data.user);
    return data.user;
  }

  async function register(name, email, password) {
    const data = await api.register(name, email, password);
    setToken(data.token);
    setUser(data.user);
    setStoredAuth(data.token, data.user);
    return data.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
    setStoredAuth(null, null);
  }

  return (
    <AuthContext.Provider value={{ user, token, mode, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
