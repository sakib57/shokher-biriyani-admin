"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { authApi } from "@/lib/api";

interface LoginCredentials {
  email: string;
  password: string;
}

export function useAuth() {
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    setAuth,
    logout: storeLogout,
  } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Login ───────────────────────────────────────────────────────────────────
  const login = useCallback(
    async (creds: LoginCredentials, redirectTo = "/") => {
      setLoading(true);
      setError(null);

      try {
        const res = await authApi.login(creds.email, creds.password);
        console.log("Access Token", res);
        const { accessToken, refreshToken, user } = res.data;

        // Only admin role is permitted in this panel
        if (user.role !== "admin") {
          setError("Access denied. This panel is for admin accounts only.");
          return false;
        }

        setAuth(user, accessToken, refreshToken);

        // Use replace so the login page is removed from browser history
        router.replace(redirectTo);
        return true;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        const raw = err?.data?.message ?? err?.message ?? "";
        const msg = Array.isArray(raw) ? raw[0] : raw;

        if (err?.status === 401) {
          setError("Invalid email or password.");
        } else if (err?.status === 403) {
          setError("Your account has been suspended.");
        } else if (!navigator.onLine) {
          setError("No internet connection. Check your network and try again.");
        } else {
          setError(msg || "Something went wrong. Please try again.");
        }

        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAuth, router],
  );

  // ── Logout ──────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    storeLogout();
    router.replace("/login");
  }, [storeLogout, router]);

  // ── Validate current session against API ────────────────────────────────────
  const validateSession = useCallback(async () => {
    try {
      await authApi.me();
      return true;
    } catch {
      storeLogout();
      router.replace("/login");
      return false;
    }
  }, [storeLogout, router]);

  return {
    user,
    isAuthenticated,
    loading,
    error,
    setError,
    login,
    logout,
    validateSession,
  };
}
