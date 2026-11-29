"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";

// ── Inner form — wrapped in Suspense for useSearchParams ─────────────────────
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("from") ?? "/";
  const { isAuthenticated } = useAuthStore();
  const { login, loading, error, setError } = useAuth();

  const [email, setEmail] = useState("superadmin@mail.com");
  const [password, setPassword] = useState("password");
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });

  // Pre-fill remembered email
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("admin_remembered_email");
    if (saved) {
      setEmail(saved);
      setRememberMe(true);
    }
  }, []);

  // Already authenticated → redirect
  useEffect(() => {
    if (isAuthenticated) router.replace(redirectTo);
  }, [isAuthenticated, redirectTo, router]);

  // ── Field-level validation ─────────────────────────────────────────────────
  const emailError =
    touched.email &&
    (!email.trim()
      ? "Email is required"
      : !/\S+@\S+\.\S+/.test(email)
        ? "Enter a valid email address"
        : null);
  const passwordError =
    touched.password &&
    (!password
      ? "Password is required"
      : password.length < 6
        ? "Password must be at least 6 characters"
        : null);
  const isFormValid = !emailError && !passwordError && !!email && !!password;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (!isFormValid) return;

    if (rememberMe) {
      localStorage.setItem(
        "admin_remembered_email",
        email.trim().toLowerCase(),
      );
    } else {
      localStorage.removeItem("admin_remembered_email");
    }

    await login({ email: email.trim().toLowerCase(), password });
  };

  return (
    <div className="w-full max-w-sm">
      {/* Mobile logo */}
      <div className="flex items-center gap-2 mb-8 lg:hidden">
        <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center text-white font-black text-sm">
          S
        </div>
        <div>
          <p className="font-black text-gray-900 text-sm leading-none">
            Alif Layla
          </p>
          <p className="text-[10px] text-gray-400 uppercase tracking-wider">
            Admin
          </p>
        </div>
      </div>

      {/* Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-black text-gray-900">Welcome back</h1>
        <p className="text-sm text-gray-500 mt-1">
          Sign in to manage your store
        </p>
      </div>

      {/* Global error banner */}
      {error && (
        <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-5 animate-in fade-in-0 slide-in-from-top-1 duration-200">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 font-medium leading-snug">
            {error}
          </p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email field */}
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-sm font-semibold text-gray-700"
          >
            Email address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              placeholder="admin@aliflayla.com"
              className={cn(
                "w-full h-10 pl-9 pr-4 rounded-lg border text-sm bg-white outline-none",
                "placeholder:text-gray-400 transition-all duration-150",
                "focus:ring-2 focus:ring-brand/20 focus:border-brand",
                emailError
                  ? "border-red-400 bg-red-50/30"
                  : "border-gray-200 hover:border-gray-300",
              )}
            />
          </div>
          {emailError && (
            <p className="text-xs text-red-500 flex items-center gap-1.5 mt-1">
              <AlertCircle className="w-3 h-3 shrink-0" />
              {emailError}
            </p>
          )}
        </div>

        {/* Password field */}
        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-sm font-semibold text-gray-700"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              id="password"
              type={showPass ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              placeholder="••••••••"
              className={cn(
                "w-full h-10 pl-9 pr-10 rounded-lg border text-sm bg-white outline-none",
                "placeholder:text-gray-400 transition-all duration-150",
                "focus:ring-2 focus:ring-brand/20 focus:border-brand",
                passwordError
                  ? "border-red-400 bg-red-50/30"
                  : "border-gray-200 hover:border-gray-300",
              )}
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              tabIndex={-1}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {passwordError && (
            <p className="text-xs text-red-500 flex items-center gap-1.5 mt-1">
              <AlertCircle className="w-3 h-3 shrink-0" />
              {passwordError}
            </p>
          )}
        </div>

        {/* Remember me */}
        <div className="flex items-center gap-2">
          <input
            id="remember"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand/20 cursor-pointer"
          />
          <label
            htmlFor="remember"
            className="text-sm text-gray-600 cursor-pointer select-none"
          >
            Remember my email
          </label>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className={cn(
            "w-full h-10 rounded-lg text-sm font-bold text-white transition-all duration-150 mt-1",
            "flex items-center justify-center gap-2 select-none",
            loading
              ? "bg-brand/60 cursor-not-allowed"
              : "bg-brand hover:bg-brand-dark active:scale-[0.98] shadow-sm shadow-brand/20",
          )}
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Signing in…
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>

      {/* Security badge */}
      <div className="flex items-center justify-center gap-1.5 mt-6 text-xs text-gray-400">
        <ShieldCheck className="w-3.5 h-3.5 text-green-400" />
        Secured with JWT — tokens refresh automatically
      </div>

      {/* Dev credential hint */}
      {process.env.NODE_ENV === "development" && (
        <div className="mt-5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl">
          <p className="text-[11px] font-semibold text-amber-700 mb-2">
            🛠 Development — quick fill
          </p>
          <button
            type="button"
            onClick={() => {
              setEmail("admin@aliflayla.com");
              setPassword("Admin@123");
              setTouched({ email: false, password: false });
              setError(null);
            }}
            className="text-[11px] font-mono text-amber-600 hover:text-amber-900 hover:underline transition-colors"
          >
            admin@aliflayla.com / Admin@123
          </button>
          <p className="text-[10px] text-amber-500 mt-1.5">
            Make sure a user with role&nbsp;
            <code className="font-mono bg-amber-100 px-1 rounded">admin</code>
            &nbsp;exists in MongoDB.
          </p>
        </div>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* ── Left branding panel (desktop only) ──────────────────────────── */}
      <div className="hidden lg:flex lg:w-[420px] xl:w-[480px] bg-white border-r border-gray-100 flex-col justify-between p-12 shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center text-white font-black text-sm">
            S
          </div>
          <div>
            <p className="font-black text-gray-900 text-base leading-none">
              Aliflayla
            </p>
            <p className="text-[10px] text-gray-400 mt-0.5 uppercase tracking-widest font-semibold">
              Admin Panel
            </p>
          </div>
        </div>

        {/* Center */}
        <div className="space-y-10">
          <div>
            <h2 className="text-3xl font-black text-gray-900 leading-tight">
              Manage your
              <br />
              wholesale business
            </h2>
            <p className="text-gray-500 text-sm mt-3 leading-relaxed max-w-xs">
              Complete control over products, orders, customers, banners, and
              analytics — all in one place.
            </p>
          </div>

          {/* Feature list */}
          <div className="space-y-3.5">
            {[
              { icon: "📦", label: "Product & inventory management" },
              { icon: "📋", label: "Order fulfilment & tracking" },
              { icon: "👥", label: "Customer & vendor management" },
              { icon: "🖼", label: "Banner & promotional control" },
              { icon: "📊", label: "Sales analytics & reporting" },
            ].map((f) => (
              <div key={f.label} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-base border border-gray-100 shrink-0">
                  {f.icon}
                </div>
                <span className="text-sm text-gray-600 font-medium">
                  {f.label}
                </span>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: "1,842", label: "Products" },
              { value: "267", label: "Orders/mo" },
              { value: "1.8K", label: "Customers" },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100"
              >
                <p className="text-lg font-black text-gray-900">{s.value}</p>
                <p className="text-[10px] text-gray-500 mt-0.5 font-medium">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-gray-400">
          © {new Date().getFullYear()} aliflayla.com Ltd. All rights reserved.
        </p>
      </div>

      {/* ── Right: login form ──────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <Suspense
          fallback={
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <span className="w-4 h-4 border-2 border-gray-300 border-t-brand rounded-full animate-spin" />
              Loading…
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
