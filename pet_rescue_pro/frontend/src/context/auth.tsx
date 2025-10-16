import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../lib/api';

type User = {
  id: number;
  username: string;
  email: string;
  role: string;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  // login accepts email (used as username) and password
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  // register accepts the payload; the implementation will retry with password_confirm if required by server
  register: (payload: any) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access');
    if (token) {
      api
        .get('/user-details/')
        .then((res) => setUser(res.data))
        .catch(() => setUser(null))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function login(username: string, password: string) {
    // Try the primary token endpoint first (/auth/token/ for simplejwt)
    let tokenResp: any = null
    try {
      tokenResp = await api.post('/auth/token/', { username, password })
    } catch (err: any) {
      // If token endpoint not present or returned 404/405, try legacy /auth/login/
      const status = err?.response?.status
      if (status === 404 || status === 405) {
        try {
          tokenResp = await api.post('/auth/login/', { username, password })
        } catch (err2: any) {
          // If legacy login accepts `email` instead of `username`, try that before failing
          const status2 = err2?.response?.status
          if (status2 === 400) {
            try {
              tokenResp = await api.post('/auth/login/', { email: username, password })
            } catch (err3) {
              throw err3
            }
          } else {
            throw err2
          }
        }
      } else {
        // For other errors, rethrow to be handled by caller
        throw err
      }
    }

    // Normalize token responses: simplejwt returns { access, refresh }
    // older endpoints may return { token } or { key } or { access }
    const data = tokenResp?.data || {}
    if (data.access) {
      localStorage.setItem('access', data.access)
      if (data.refresh) localStorage.setItem('refresh', data.refresh)
    } else if (data.token || data.key) {
      const t = data.token || data.key
      localStorage.setItem('access', t)
    } else {
      // Unexpected token shape
      throw new Error('Unexpected token response from server')
    }

    const userRes = await api.get('/user-details/')
    setUser(userRes.data)
  }

  function logout() {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    setUser(null);
  }

  async function register(payload: any) {
    try {
      const res = await api.post('/auth/register/', payload)
      const data = res?.data || {}
      // If registration response contains a token or user, use it to set auth state immediately
      const access = data.access || data.token || data.key || null
      if (access) {
        localStorage.setItem('access', access)
        if (data.refresh) localStorage.setItem('refresh', data.refresh)
        // if user object returned, set it, otherwise fetch user-details
        if (data.user) setUser(data.user)
        else {
          try {
            const userRes = await api.get('/user-details/')
            setUser(userRes.data)
          } catch (_) {
            // ignore
          }
        }
      }
      return
    } catch (err: any) {
      const data = err?.response?.data
      // If server requires password_confirm, retry with that field set
      if (data && (data.password_confirm || data.password_confirm === undefined) && payload.password) {
        const retry = { ...payload, password_confirm: payload.password }
        const res2 = await api.post('/auth/register/', retry)
        const data2 = res2?.data || {}
        const access2 = data2.access || data2.token || data2.key || null
        if (access2) {
          localStorage.setItem('access', access2)
          if (data2.refresh) localStorage.setItem('refresh', data2.refresh)
          if (data2.user) setUser(data2.user)
          else {
            try {
              const userRes = await api.get('/user-details/')
              setUser(userRes.data)
            } catch (_) {}
          }
        }
        return
      }
      // otherwise rethrow for UI to handle
      throw err
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};
