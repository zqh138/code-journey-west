import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api/client";

export type User = {
  id: string;
  email: string;
  name: string;
  createdAt?: string;
  aiUsage?: number;
  totalSolved?: number;
  easySolved?: number;
  mediumSolved?: number;
  hardSolved?: number;
};

type AuthValue = {
  token: string | null;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const hydratedRef = useRef(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const isExpired = useCallback((t: string) => {
    try {
      const [, payload] = t.split(".");
      if (!payload) return false;
      const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
      const exp = Number(json?.exp ?? 0);
      if (!exp) return false;
      return Date.now() >= exp * 1000;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    const t = localStorage.getItem("sf_token");
    const raw = localStorage.getItem("sf_user");
    let u: User | null = null;
    try {
      u = raw ? (JSON.parse(raw) as User) : null;
    } catch {
      u = null;
    }
    if (t && isExpired(t)) {
      localStorage.removeItem("sf_token");
      localStorage.removeItem("sf_user");
      setToken(null);
      setUser(null);
    } else {
      setToken(t);
      setUser(u);
    }
    hydratedRef.current = true;
  }, [isExpired]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    if (token) localStorage.setItem("sf_token", token);
    else localStorage.removeItem("sf_token");
  }, [token]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    if (user) localStorage.setItem("sf_user", JSON.stringify(user));
    else localStorage.removeItem("sf_user");
  }, [user]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post("/api/auth/login", { email, password });
    setToken(res.data.token);
    setUser(res.data.user);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await api.post("/api/auth/register", { name, email, password });
    setToken(res.data.token);
    setUser(res.data.user);
  }, []);

  const updateName = useCallback(async (name: string) => {
    const res = await api.put("/api/auth/me", { name });
    setUser(res.data);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  // Auto-logout on 401 (token expired/invalid)
  useEffect(() => {
    const id = api.interceptors.response.use(
      (r) => r,
      (err) => {
        if (err?.response?.status === 401) {
          setToken(null);
          setUser(null);
        }
        return Promise.reject(err);
      }
    );
    return () => {
      api.interceptors.response.eject(id);
    };
  }, []);

  // Auto-clear if token expires while app is open
  useEffect(() => {
    if (!token) return;
    if (!isExpired(token)) return;
    setToken(null);
    setUser(null);
  }, [token, isExpired]);

  const value = useMemo(
    () => ({ token, user, login, register, updateName, logout }),
    [token, user, login, register, updateName, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used within AuthProvider");
  return ctx;
}

