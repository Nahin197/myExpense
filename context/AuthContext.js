"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const AuthContext = createContext({
  user: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Check active session on mount & restore cached user immediately to eliminate waterfalls
  const checkSession = async () => {
    try {
      const res = await fetch("/api/auth/session");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
          try {
            localStorage.setItem("spendwise_user", JSON.stringify(data.user));
          } catch {}
        } else {
          setUser(null);
          try {
            localStorage.removeItem("spendwise_user");
          } catch {}
        }
      } else {
        setUser(null);
        try {
          localStorage.removeItem("spendwise_user");
        } catch {}
      }
    } catch (err) {
      console.error("Session check failed:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Instant user recovery on client mount
    try {
      const cached = localStorage.getItem("spendwise_user");
      if (cached) {
        setUser(JSON.parse(cached));
        setLoading(false);
      }
    } catch {}
    checkSession();
  }, []);

  const login = async (email, password) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to log in.");
    }

    setUser(data.user);
    try {
      localStorage.setItem("spendwise_user", JSON.stringify(data.user));
    } catch {}
    router.push("/");
    router.refresh();
    return data.user;
  };

  const register = async (name, email, password, confirmPassword, autoRedirect = true) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, confirmPassword }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to register.");
    }

    setUser(data.user);
    try {
      localStorage.setItem("spendwise_user", JSON.stringify(data.user));
    } catch {}
    if (autoRedirect) {
      router.push("/");
      router.refresh();
    }
    return data.user;
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout request failed:", err);
    } finally {
      setUser(null);
      try {
        localStorage.removeItem("spendwise_user");
        sessionStorage.clear();
      } catch {}
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
