"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  Package,
  ShoppingCart,
  SquarePen,
  Users,
  // Layers,
  Image,
  ChevronDown,
  ChevronRight,
  LogOut,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  ImageIcon,
  // Leaf,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import { orderApi } from "@/lib/apiService";

interface NavChild {
  label: string;
  href: string;
}
interface NavItem {
  label: string;
  href?: string;
  icon: React.ElementType;
  badge?: number;
  children?: NavChild[];
}

// Dynamic nav items with badge function
const getNavItems = (pendingCount: number): NavItem[] => [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  // {
  //   label: "Categories",
  //   icon: Layers,
  //   href: "/categories",
  // },
  // {
  //   label: "Brands",
  //   icon: Leaf,
  //   href: "/brands",
  // },
  {
    label: "Products",
    icon: Package,
    children: [
      { label: "Product List", href: "/products" },
      { label: "Product Create", href: "/products/create" },
      { label: "Categories", href: "/categories" },
      { label: "Brands", href: "/brands" },
    ],
  },
  {
    label: "Orders",
    icon: ShoppingCart,
    badge: pendingCount,
    href: "/orders",
  },
  {
    label: "Create Order",
    icon: SquarePen,
    href: "/orders/new",
  },
  { label: "Customers", href: "/users", icon: Users },
  { label: "Banners", href: "/banners", icon: Image },
  { label: "Settings", href: "/settings", icon: Settings },
];

function Item({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const path = usePathname();
  const isChildActive = item.children?.some((c) => path.startsWith(c.href));
  const [open, setOpen] = useState(!!isChildActive);
  const active = item.href ? path === item.href : isChildActive;

  if (item.children)
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
            active
              ? "bg-gray-100 text-gray-900"
              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
          )}
        >
          <item.icon className="w-4 h-4 shrink-0 text-gray-500" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="text-[10px] bg-red-500 text-white rounded-full px-1.5 py-0.5 font-bold">
                  {item.badge}
                </span>
              )}
              {open ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              )}
            </>
          )}
        </button>
        {!collapsed && open && (
          <div className="mt-0.5 ml-7 border-l border-gray-200 pl-3 space-y-0.5">
            {item.children.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className={cn(
                  "block px-3 py-1.5 rounded-md text-sm transition-colors",
                  path === c.href
                    ? "text-brand font-semibold bg-brand/5"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50",
                )}
              >
                {c.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    );

  return (
    <Link
      href={item.href!}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
        active
          ? "bg-gray-100 text-gray-900"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
      )}
    >
      <item.icon
        className={cn(
          "w-4 h-4 shrink-0",
          active ? "text-brand" : "text-gray-400",
        )}
      />
      {!collapsed && (
        <>
          <span className="flex-1">{item.label}</span>
          {item.badge !== undefined && item.badge > 0 && (
            <span className="text-[10px] bg-red-500 text-white rounded-full px-1.5 py-0.5 font-bold">
              {item.badge}
            </span>
          )}
        </>
      )}
    </Link>
  );
}

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}
export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { logout } = useAuth();
  const { user } = useAuthStore();
  const [pendingCount, setPendingCount] = useState(0);
  // const [loading, setLoading] = useState(true);

  // Fetch pending orders count
  useEffect(() => {
    const fetchPendingOrders = async () => {
      try {
        const response = await orderApi.list({ status: "pending" });

        if (response.success) {
          setPendingCount(response.data.meta.total);
        }
      } catch (error) {
        console.error("Failed to fetch pending orders:", error);
        setPendingCount(0);
      } finally {
        // setLoading(false);
      }
    };

    fetchPendingOrders();

    // Optional: Set up polling every 30 seconds to update badge
    const interval = setInterval(fetchPendingOrders, 30000);

    return () => clearInterval(interval);
  }, []);

  const navItems = getNavItems(pendingCount);

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "A";

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex flex-col bg-white border-r border-gray-200 transition-all duration-200",
        collapsed ? "w-[60px]" : "w-56",
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex items-center h-14 border-b border-gray-100 px-3 shrink-0",
          collapsed ? "justify-center" : "justify-between px-4",
        )}
      >
        {!collapsed && (
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-brand rounded-md flex items-center justify-center text-white font-black text-xs shrink-0">
              A
            </div>
            <div>
              <p className="font-black text-gray-900 text-sm leading-none">
                Alif Layla
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5">Admin</p>
            </div>
          </Link>
        )}
        {collapsed && (
          <div className="w-7 h-7 bg-brand rounded-md flex items-center justify-center text-white font-black text-xs">
            S
          </div>
        )}
        {!collapsed && (
          <button
            onClick={onToggle}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-md hover:bg-gray-100 transition-colors"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-3 px-2 space-y-0.5">
        {collapsed && (
          <button
            onClick={onToggle}
            className="w-full flex justify-center p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg mb-1 transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}
        {navItems.map((item, index) => (
          <Item key={index} item={item} collapsed={collapsed} />
        ))}
      </nav>

      {/* User */}
      {!collapsed && (
        <div className="border-t border-gray-100 p-3 shrink-0">
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
            <div className="w-7 h-7 rounded-full bg-brand flex items-center justify-center text-white text-[11px] font-bold shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-gray-800 text-xs font-semibold truncate">
                {user?.name ?? "Admin"}
              </p>
              <p className="text-gray-400 text-[10px] truncate">
                {user?.email ?? ""}
              </p>
            </div>
            <button
              onClick={logout}
              className="text-gray-300 hover:text-red-400 transition-colors p-1"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
