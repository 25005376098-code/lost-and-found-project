import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const apiBase = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

const TOKEN_KEYS = ['lf_token', 'token', 'authToken', 'accessToken'];
const USER_KEY = 'lf_user';

function readStoredToken() {
  for (const key of TOKEN_KEYS) {
    const val = localStorage.getItem(key);
    if (val) return val;
  }
  return null;
}

function writeStoredToken(token) {
  if (!token) return;
  localStorage.setItem('lf_token', token);
  localStorage.setItem('token', token);
}

function clearStoredAuth() {
  for (const key of TOKEN_KEYS) {
    localStorage.removeItem(key);
  }
  localStorage.removeItem(USER_KEY);
}

function normalizeUser(rawUser) {
  if (!rawUser || typeof rawUser !== 'object') return null;
  return {
    ...rawUser,
    fullName: rawUser.fullName || rawUser.full_name || '',
    studentId: rawUser.studentId ?? rawUser.student_id ?? null,
    role: rawUser.role || 'student'
  };
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readStoredToken());
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? normalizeUser(JSON.parse(saved)) : null;
    } catch (_) {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const persistAuth = (nextToken, nextUser) => {
    const cleanUser = normalizeUser(nextUser);
    if (nextToken) {
      writeStoredToken(nextToken);
      setToken(nextToken);
    }
    if (cleanUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(cleanUser));
      setUser(cleanUser);
    }
  };

  useEffect(() => {
    if (!token) return;

    let active = true;
    fetch(`${apiBase}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.user) return;
        const cleanUser = normalizeUser(data.user);
        localStorage.setItem(USER_KEY, JSON.stringify(cleanUser));
        setUser(cleanUser);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [token]);

  const login = async (emailOrPayload, maybePassword) => {
    const payload =
      typeof emailOrPayload === 'object' && emailOrPayload !== null
        ? {
            email: String(emailOrPayload.email || '').trim().toLowerCase(),
            password: emailOrPayload.password || ''
          }
        : {
            email: String(emailOrPayload || '').trim().toLowerCase(),
            password: maybePassword || ''
          };

    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const firstError = Array.isArray(data.errors) && data.errors[0]?.message;
        throw new Error(firstError || data.message || 'Login nahi ho saka.');
      }

      const nextToken = data.token || data.accessToken || '';
      const nextUser = normalizeUser(data.user || data);
      persistAuth(nextToken, nextUser);

      return { ...data, token: nextToken, user: nextUser };
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    const role = formData?.role === 'admin' ? 'admin' : 'student';
    const payload = {
      fullName: String(formData?.fullName || formData?.full_name || '').trim(),
      email: String(formData?.email || '').trim().toLowerCase(),
      password: formData?.password || '',
      role,
      ...(role === 'admin'
        ? {}
        : {
            studentId: String(formData?.studentId || formData?.student_id || '').trim(),
            department: String(formData?.department || '').trim()
          })
    };

    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const firstError = Array.isArray(data.errors) && data.errors[0]?.message;
        throw new Error(firstError || data.message || 'Registration nahi ho saki.');
      }

      const nextToken = data.token || data.accessToken || '';
      const nextUser = normalizeUser(data.user || data);
      persistAuth(nextToken, nextUser);

      return { ...data, token: nextToken, user: nextUser };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = Boolean(token && user);
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout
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