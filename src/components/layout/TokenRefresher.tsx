"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import { authApi } from "@/lib/api";

// Refresh the access token 2 minutes before the default 7-day expiry.
// In practice, we refresh every 6 hours to keep the session alive across
// long working sessions without bothering the user.
const REFRESH_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours

export function TokenRefresher() {
  const { refreshToken, setAccessToken, logout } = useAuthStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const doRefresh = async () => {
    if (!refreshToken) return;
    try {
      const res = await authApi.refresh(refreshToken);
      const newToken = res.data.accessToken;
      setAccessToken(newToken);
    } catch {
      // Refresh token expired — force re-login
      logout();
    }
  };

  useEffect(() => {
    if (!refreshToken) return;

    // Refresh once immediately on mount (in case the stored token is stale)
    doRefresh();

    // Then refresh on a regular schedule
    intervalRef.current = setInterval(doRefresh, REFRESH_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshToken]);

  // This component renders nothing — it runs purely as a side effect
  return null;
}
