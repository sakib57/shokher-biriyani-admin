"use client";
import { Bell, Search, Menu } from "lucide-react";
import { Input, Avatar, AvatarFallback } from "@/components/ui/index";
import { useAuthStore } from "@/store/authStore";

interface TopbarProps {
  title: string;
  onMenuClick: () => void;
}
export function Topbar({ title, onMenuClick }: TopbarProps) {
  const { user } = useAuthStore();
  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "A";
  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-gray-200 flex items-center gap-4 px-5 shrink-0">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-gray-400 hover:text-gray-600 transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>
      <h1 className="text-sm font-semibold text-gray-800 hidden md:block">
        {title}
      </h1>
      <div className="flex-1" />
      <div className="relative hidden md:block w-52">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
        <Input
          placeholder="Search..."
          className="pl-8 h-8 text-xs bg-gray-50 border-gray-200 focus-visible:ring-gray-300"
        />
      </div>
      <button className="relative text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
        <Bell className="w-4 h-4" />
        <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-brand rounded-full" />
      </button>
      <Avatar className="h-7 w-7 cursor-pointer">
        <AvatarFallback className="bg-brand text-white text-[11px] font-bold">
          {initials}
        </AvatarFallback>
      </Avatar>
    </header>
  );
}
