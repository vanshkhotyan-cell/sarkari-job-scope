import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('sjs_token'));
  const [studentId, setStudentId] = useState(() => localStorage.getItem('sjs_student_id'));
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    authAPI
      .me()
      .then((res) => {
        setUser(res.data.user);
        if (res.data.user?.studentProfile) {
          setStudentId(res.data.user.studentProfile);
          localStorage.setItem('sjs_student_id', res.data.user.studentProfile);
        }
      })
      .catch(() => {
        localStorage.removeItem('sjs_token');
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const saveAuth = (newToken, newUser) => {
    localStorage.setItem('sjs_token', newToken);
    setToken(newToken);
    setUser(newUser);
    if (newUser?.studentProfile) {
      localStorage.setItem('sjs_student_id', newUser.studentProfile);
      setStudentId(newUser.studentProfile);
    }
  };

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    saveAuth(res.data.token, res.data.user);
    return res.data;
  };

  const register = async (name, email, password) => {
    const res = await authAPI.register({ name, email, password });
    saveAuth(res.data.token, res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('sjs_token');
    setToken(null);
    setUser(null);
  };

  const updateActiveStudentId = (id) => {
    if (id) {
      localStorage.setItem('sjs_student_id', id);
      setStudentId(id);
    } else {
      localStorage.removeItem('sjs_student_id');
      setStudentId(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        studentId,
        loading,
        login,
        register,
        logout,
        updateActiveStudentId,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
