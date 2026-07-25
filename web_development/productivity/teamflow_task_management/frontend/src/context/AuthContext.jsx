import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const login = async (values) => {
    const response = await api.post("/auth/login", values);
    setUser(response.data.data.user);
    return response.data.data.user;
  };

  const register = async (values) => {
    const response = await api.post("/auth/register", values);
    setUser(response.data.data.user);
    return response.data.data.user;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  const clearSession = () => {
    setUser(null);
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.data.user);
      } catch {
        clearSession();
      } finally {
        setInitializing(false);
      }
    };

    loadProfile();
  }, []);

  useEffect(() => {
    window.addEventListener("teamflow:unauthorized", clearSession);
    return () => window.removeEventListener("teamflow:unauthorized", clearSession);
  }, []);

  const value = useMemo(
    () => ({
      user,
      initializing,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [user, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
