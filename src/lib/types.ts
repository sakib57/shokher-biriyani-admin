export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type PaymentStatus = "paid" | "unpaid" | "partially_paid" | "refunded";

export type UserRole = "customer" | "admin" | "vendor";

export type UserStatus = "active" | "inactive" | "suspended";

export type BannerPlacement =
  | "hero"
  | "promo_side"
  | "category_top"
  | "flash_sale"
  | "popup";

export interface Banner {
  _id: string;
  title: string;
  subtitle?: string;
  image: string;
  link: string;
  cta?: string;
  bgColor?: string;
  placement: BannerPlacement;
  isActive: boolean;
  sortOrder: number;
  clickCount: number;
  startsAt?: string;
  endsAt?: string | null;
}

export interface SiteSettings {
  logo: { url: string; alt: string };
  favicon: { url: string };
  banners: Banner[];
  contact: { phone: string; email: string; whatsapp: string };
  footer: {
    address: string;
    description: string;
    socialLinks: Record<string, string>;
    copyrightText: string;
  };
  seo: { title: string; description: string; keywords: string };
  store: {
    name: string;
    tagline: string;
    supportEmail: string;
    supportPhone: string;
    address: string;
  };
  order: {
    freeDeliveryThreshold: number;
    standardDeliveryFee: number;
    minOrderAmount: number;
  };
  features: {
    flashSale: boolean;
    reviews: boolean;
    rewardPoints: boolean;
    guestCheckout: boolean;
    maintenanceMode: boolean;
  };
}
