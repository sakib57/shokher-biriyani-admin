"use client";
import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { cn } from "@/lib/utils";
import { AuthGuard } from "./AuthGuard";
import { TokenRefresher } from "./TokenRefresher";

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
}
export function AdminLayout({
  children,
  title = "Dashboard",
}: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <AuthGuard>
      <TokenRefresher />
      <div className="min-h-screen bg-gray-50">
        {/* Desktop sidebar */}
        <div className="hidden lg:block">
          <Sidebar
            collapsed={collapsed}
            onToggle={() => setCollapsed(!collapsed)}
          />
        </div>
        {/* Mobile sidebar */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/20"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-50">
              <Sidebar
                collapsed={false}
                onToggle={() => setMobileOpen(false)}
              />
            </div>
          </div>
        )}
        {/* Main */}
        <div
          className={cn(
            "flex flex-col min-h-screen transition-all duration-200",
            collapsed ? "lg:pl-[60px]" : "lg:pl-56",
          )}
        >
          <Topbar onMenuClick={() => setMobileOpen(true)} title={title} />
          <main className="flex-1 p-5 lg:p-6">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}
