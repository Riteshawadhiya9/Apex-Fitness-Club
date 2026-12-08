"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Apex Fitness Club — Auth Context
// Manages authenticated member state via GET /api/auth/me (httpOnly cookie).
// ─────────────────────────────────────────────────────────────────────────────

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { apiGet, apiPost, ApiError } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MembershipStatus {
  planSlug: string | null;
  planName: string | null;
  status: "active" | "expired" | "none";
  startDate: string | null;
  endDate: string | null;
  qrToken: string | null;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  phoneVerified?: boolean;
  role: "member" | "admin";
  membership: MembershipStatus;
}

export interface SendOtpResult {
  message: string;
  phone: string;
  expiresInSeconds: number;
  devOtp?: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  sendPhoneOtp: (phone: string) => Promise<SendOtpResult>;
  verifyPhoneOtp: (
    phone: string,
    otp: string,
    options?: { purpose?: "login" | "verify"; name?: string }
  ) => Promise<{ verified: boolean; phone?: string }>;
  register: (
    name: string,
    email: string,
    phone: string,
    password: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiGet<{ user: User }>("/auth/me");
      setUser(data.user ?? null);
    } catch (err) {
      // 401 → not authenticated; any other error → still treat as logged out
      if (err instanceof ApiError && err.status !== 401) {
        console.error("[AuthContext] refreshUser error:", err);
      }
      setUser(null);
    }
  }, []);

  // Hydrate auth state on mount
  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      await apiPost("/auth/login", { email, password });
      await refreshUser();
    },
    [refreshUser]
  );

  const loginWithGoogle = useCallback(
    async (credential: string) => {
      await apiPost("/auth/google", { credential });
      await refreshUser();
    },
    [refreshUser]
  );

  const sendPhoneOtp = useCallback(async (phone: string) => {
    return apiPost<SendOtpResult>("/auth/otp/send", { phone });
  }, []);

  const verifyPhoneOtp = useCallback(
    async (
      phone: string,
      otp: string,
      options?: { purpose?: "login" | "verify"; name?: string }
    ) => {
      const purpose = options?.purpose ?? "login";
      const data = await apiPost<{ verified: boolean; phone?: string; user?: User }>(
        "/auth/otp/verify",
        {
          phone,
          otp,
          purpose,
          name: options?.name,
        }
      );
      if (purpose === "login" || data.user) {
        await refreshUser();
      }
      return { verified: data.verified, phone: data.phone };
    },
    [refreshUser]
  );

  const register = useCallback(
    async (name: string, email: string, phone: string, password: string) => {
      await apiPost("/auth/register", { name, email, phone, password });
      await refreshUser();
    },
    [refreshUser]
  );

  const logout = useCallback(async () => {
    try {
      await apiPost("/auth/logout");
    } catch {
      // ignore errors
    } finally {
      setUser(null);
    }
  }, []);

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthContext.Provider
        value={{
          user,
          loading,
          login,
          loginWithGoogle,
          sendPhoneOtp,
          verifyPhoneOtp,
          register,
          logout,
          refreshUser,
        }}
      >
        {children}
      </AuthContext.Provider>
    </GoogleOAuthProvider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
