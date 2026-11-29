// Lightweight fetch wrapper that:
//  1. Injects Authorization header from stored token
//  2. Auto-refreshes on 401 using refresh token
//  3. Returns typed responses

const API_BASE = process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "http://localhost:9000";

// ─── Types ────────────────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
  };
}

// ─── Token helpers (no import cycle — read directly from localStorage) ────────
export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("alif-layla-admin-auth");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state?.accessToken ?? null;
  } catch {
    return null;
  }
}

function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("alif-layla-admin-auth");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state?.refreshToken ?? null;
  } catch {
    return null;
  }
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────
let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (t: string) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  reject: (e: any) => void;
}> = [];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function drainQueue(token: string | null, error: any) {
  pendingQueue.forEach((p) => (token ? p.resolve(token) : p.reject(error)));
  pendingQueue = [];
}

async function tryRefresh(): Promise<string> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error("No refresh token");

  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) throw new Error("Refresh failed");

  const data: ApiResponse<LoginResponse> = await res.json();
  const newToken = data.data.accessToken;

  // Update store without importing it (avoids SSR issues)
  try {
    const raw = localStorage.getItem("alif-layla-admin-auth");
    const parsed = raw ? JSON.parse(raw) : { state: {} };
    parsed.state.accessToken = newToken;
    localStorage.setItem("alif-layla-admin-auth", JSON.stringify(parsed));
  } catch {}

  return newToken;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit & { skipAuth?: boolean } = {},
): Promise<ApiResponse<T>> {
  const { skipAuth, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers as Record<string, string>),
  };

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE}${endpoint}`;

  let res = await fetch(url, { ...fetchOptions, headers });

  // ── 401 → try refresh ──────────────────────────────────────────────────────
  if (res.status === 401 && !skipAuth) {
    if (isRefreshing) {
      // Queue subsequent calls while refresh is in flight
      const newToken = await new Promise<string>((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      });
      headers["Authorization"] = `Bearer ${newToken}`;
      res = await fetch(url, { ...fetchOptions, headers });
    } else {
      isRefreshing = true;
      try {
        const newToken = await tryRefresh();
        drainQueue(newToken, null);
        headers["Authorization"] = `Bearer ${newToken}`;
        res = await fetch(url, { ...fetchOptions, headers });
      } catch (err) {
        drainQueue(null, err);
        // Force logout
        localStorage.removeItem("alif-layla-admin-auth");
        if (typeof window !== "undefined") window.location.href = "/login";
        throw err;
      } finally {
        isRefreshing = false;
      }
    }
  }

  const data = await res.json();

  if (!res.ok) {
    const message = data?.message ?? `HTTP ${res.status}`;
    const error = new Error(
      Array.isArray(message) ? message.join(", ") : message,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ) as any;
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

// ─── Auth API helpers ─────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      skipAuth: true,
    }),

  me: () => apiFetch("/auth/me"),

  refresh: (refreshToken: string) =>
    apiFetch<LoginResponse>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
      skipAuth: true,
    }),
};
