import { createContext, useContext, useEffect, useState } from "react";
import * as api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("rc_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("rc_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .fetchMe()
      .then(({ user: freshUser }) => {
        setUser(freshUser);
        localStorage.setItem("rc_user", JSON.stringify(freshUser));
      })
      .catch(() => {
        setUser(null);
        localStorage.removeItem("rc_token");
        localStorage.removeItem("rc_user");
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = ({ user: newUser, access_token }) => {
    localStorage.setItem("rc_token", access_token);
    localStorage.setItem("rc_user", JSON.stringify(newUser));
    setUser(newUser);
  };

  const handleSignup = async (payload) => {
    const data = await api.signup(payload);
    persistSession(data);
    return data.user;
  };

  const handleLogin = async (payload) => {
    const data = await api.login(payload);
    persistSession(data);
    return data.user;
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Even if the request fails (e.g. token already expired), still
      // clear local state so the user isn't stuck "logged in".
    }
    localStorage.removeItem("rc_token");
    localStorage.removeItem("rc_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        isAuthenticated: !!user,
        isStaff: user?.role === "staff",
        signup: handleSignup,
        login: handleLogin,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
