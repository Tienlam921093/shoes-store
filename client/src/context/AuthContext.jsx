// Language: JavaScript JSX. Frameworks/Libraries: React Context, Axios, JWT storage.

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  api,
  authChangedEvent,
  authStorageKeys,
  clearStoredAuth,
  storeAuth,
} from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const rawUser = localStorage.getItem(authStorageKeys.user);
    return rawUser ? JSON.parse(rawUser) : null;
  });

  useEffect(() => {
    const syncAuth = () => {
      const rawUser = localStorage.getItem(authStorageKeys.user);
      setUser(rawUser ? JSON.parse(rawUser) : null);
    };

    window.addEventListener(authChangedEvent, syncAuth);
    return () => window.removeEventListener(authChangedEvent, syncAuth);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", {
      email: email.trim().toLowerCase(),
      password,
    });
    storeAuth(data.token, data.user);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post("/auth/register", { name, email, password });
    storeAuth(data.token, data.user);
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async (name) => {
    const { data } = await api.put("/auth/me", { name });
    localStorage.setItem(authStorageKeys.user, JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const changePassword = async (currentPassword, newPassword) => {
    const { data } = await api.post("/auth/change-password", {
      currentPassword,
      newPassword,
    });
    return data;
  };

  const logout = () => {
    clearStoredAuth();
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, login, register, updateProfile, changePassword, logout }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
