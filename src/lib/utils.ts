// ============== Shadcn utils ================
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

//============== custom utils ================
// Generate page numbers
export const getPageNumbers = (totalPages: number, current: number) => {
  if (!totalPages) return [];

  // const totalPages = response.meta.totalPages;
  // const current = currentPage;
  const pages: (number | "ellipsis")[] = [];

  if (totalPages <= 3) {
    // যদি ৩ বা তার কম পেজ থাকে, সব দেখান
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    // সর্বদা ৩টি পেজ দেখাবে
    if (current <= 2) {
      // শুরুতে: 1, 2, 3, ..., শেষ
      pages.push(1, 2, 3, "ellipsis", totalPages);
    } else if (current >= totalPages - 1) {
      // শেষে: ১ম, ..., শেষ-২, শেষ-১, শেষ
      pages.push(1, "ellipsis", totalPages - 2, totalPages - 1, totalPages);
    } else {
      // মাঝামাঝি: ১ম, ..., current-1, current, current+1, ..., শেষ
      pages.push(
        1,
        "ellipsis",
        current - 1,
        current,
        current + 1,
        "ellipsis",
        totalPages,
      );
    }
  }

  return pages;
};

export const formatPrice = (n: number) =>
  isNaN(n) ? "NAN" : `৳${n.toLocaleString("en-BD")} `;
export const formatNumber = (n: number) =>
  n >= 1e6
    ? `${(n / 1e6).toFixed(1)}M`
    : n >= 1e3
      ? `${(n / 1e3).toFixed(1)}K`
      : `${n}`;
export const formatDate = (d: string | Date) =>
  new Date(d).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const formatDateTime = (d: string | Date) =>
  new Date(d).toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
export const pctChange = (cur: number, prev: number) =>
  prev === 0 ? 100 : Math.round(((cur - prev) / prev) * 100);
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

export const JsonHeader = {
  Accept: "application/json",
  "Content-Type": "application/json",
};
