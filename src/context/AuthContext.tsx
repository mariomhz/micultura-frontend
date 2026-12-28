"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken, setAccessToken, clearAccessToken } from "@/lib/accessToken";
import { logout as logoutRequest, refresh as refreshRequest } from "@/services/auth";

interface AuthUser {
  id: string;
  nombre: string;
  email: string;
  rol: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => Promise<void>;
  /** Get a new token so the session reflects edited profile data. */
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function decodeTokenPayload(token: string): AuthUser | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    // JWT segments are base64url-encoded UTF-8; atob alone rejects "-" and "_"
    // and garbles accented names.
    const binary = atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof payload.exp === "number" && payload.exp * 1000 < Date.now()) {
      return null;
    }
    return {
      id: payload.id,
      nombre: payload.nombre,
      email: payload.sub,
      rol: payload.rol,
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function restore() {
      const cookieToken = getAccessToken();
      const decoded = cookieToken ? decodeTokenPayload(cookieToken) : null;
      if (decoded) {
        if (!cancelled) setUser(decoded);
      } else {
        // Offline counts as "no session"; it must not leave isLoading stuck.
        const refreshed = await refreshRequest().catch(() => null);
        if (!cancelled && refreshed) {
          setAccessToken(refreshed.token);
          setUser(refreshed.user);
        } else if (!cancelled) {
          clearAccessToken();
        }
      }
      if (!cancelled) setIsLoading(false);
    }

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback((token: string, authUser: AuthUser) => {
    setAccessToken(token);
    setUser(authUser);
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    clearAccessToken();
    setUser(null);
    router.push("/login");
  }, [router]);

  const refreshSession = useCallback(async () => {
    const refreshed = await refreshRequest().catch(() => null);
    if (refreshed) login(refreshed.token, refreshed.user);
  }, [login]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
