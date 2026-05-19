import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "Admin" | "Approver" | "Finance Analyst" | "Reviewer" | "Requestor";

export interface AuthUser {
  email: string;
  name: string;
  role: Role;
  initials: string;
}

interface AuthState {
  user: AuthUser | null;
  login: (email: string, password: string) => { ok: true } | { ok: false; error: string };
  logout: () => void;
}

const MOCK_USERS: Record<string, { password: string; user: AuthUser }> = {
  "admin@polycab.com": {
    password: "Client123!",
    user: { email: "admin@polycab.com", name: "Aarav Mehta", role: "Admin", initials: "AM" },
  },
};

const AuthContext = createContext<AuthState | null>(null);
const STORAGE_KEY = "polycab-capex-auth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const login = useCallback((email: string, password: string) => {
    const entry = MOCK_USERS[email.toLowerCase().trim()];
    if (!entry || entry.password !== password) {
      return { ok: false as const, error: "Invalid email or password." };
    }
    setUser(entry.user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entry.user));
    return { ok: true as const };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
