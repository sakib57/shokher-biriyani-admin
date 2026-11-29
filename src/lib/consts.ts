import { OrderStatus, PaymentStatus } from "./types";

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price ↑" },
  { value: "price_desc", label: "Price ↓" },
  { value: "rating", label: "Best rated" },
];

export const STATUS_BADGE: Record<
  OrderStatus,
  "success" | "info" | "warning" | "purple" | "destructive" | "secondary"
> = {
  delivered: "success",
  shipped: "info",
  confirmed: "info",
  processing: "purple",
  pending: "warning",
  cancelled: "destructive",
  refunded: "destructive",
};

export const ALL_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export const ALL_PAYMENT_STATUSES: PaymentStatus[] = [
  "unpaid",
  "paid",
  "partially_paid",
  "refunded",
];

export const PAYMENT_BADGE: Record<
  string,
  "success" | "warning" | "destructive" | "secondary"
> = {
  paid: "success",
  unpaid: "warning",
  refunded: "destructive",
};

export const inputCls =
  "w-full h-9 px-3 text-sm border border-gray-200 rounded-lg outline-none " +
  "focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all placeholder:text-gray-400";
