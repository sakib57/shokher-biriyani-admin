// ─── Analytics ────────────────────────────────────────────────────────────────
export const revenueData = [
  { month: "Oct", revenue: 284000, orders: 142, customers: 98 },
  { month: "Nov", revenue: 315000, orders: 168, customers: 114 },
  { month: "Dec", revenue: 421000, orders: 221, customers: 156 },
  { month: "Jan", revenue: 389000, orders: 198, customers: 132 },
  { month: "Feb", revenue: 447000, orders: 234, customers: 171 },
  { month: "Mar", revenue: 512000, orders: 267, customers: 189 },
];
export const categoryRevenue = [
  { name: "Office Supplies", value: 142000, color: "#e8212a" },
  { name: "Electronics", value: 118000, color: "#3b82f6" },
  { name: "Cleaning", value: 87000, color: "#10b981" },
  { name: "Safety", value: 64000, color: "#f59e0b" },
  { name: "Stationery", value: 58000, color: "#8b5cf6" },
  { name: "Others", value: 43000, color: "#6b7280" },
];
export const weeklyOrders = [
  { day: "Mon", orders: 34 },
  { day: "Tue", orders: 48 },
  { day: "Wed", orders: 41 },
  { day: "Thu", orders: 55 },
  { day: "Fri", orders: 62 },
  { day: "Sat", orders: 71 },
  { day: "Sun", orders: 29 },
];
export const dashboardStats = {
  revenue: { value: 512000, prev: 447000 },
  orders: { value: 267, prev: 234 },
  customers: { value: 1840, prev: 1651 },
  products: { value: 1842, prev: 1790 },
  pendingOrders: 18,
  lowStockItems: 23,
  newUsersToday: 14,
  revenueToday: 28400,
};

// ─── Orders ───────────────────────────────────────────────────────────────────
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";
export type PaymentStatus = "paid" | "unpaid" | "partially_paid" | "refunded";

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customer: { name: string; email: string; phone: string };
  items: number;
  total: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  address: string;
  createdAt: string;
}

export const adminOrders: AdminOrder[] = [
  {
    id: "1",
    orderNumber: "SND-20260401-00267",
    customer: {
      name: "Md. Rafiqul Islam",
      email: "rafiq@email.com",
      phone: "01711000001",
    },
    items: 3,
    total: 2660,
    paymentMethod: "bKash",
    paymentStatus: "paid",
    status: "delivered",
    address: "House 12, Banani, Dhaka",
    createdAt: "2026-04-01T10:30:00Z",
  },
  {
    id: "2",
    orderNumber: "SND-20260401-00266",
    customer: {
      name: "Sarah Ahmed",
      email: "sarah@email.com",
      phone: "01711000002",
    },
    items: 2,
    total: 1950,
    paymentMethod: "Nagad",
    paymentStatus: "paid",
    status: "shipped",
    address: "Road 5, Gulshan, Dhaka",
    createdAt: "2026-04-01T09:15:00Z",
  },
  {
    id: "3",
    orderNumber: "SND-20260401-00265",
    customer: {
      name: "Karim Chowdhury",
      email: "karim@email.com",
      phone: "01711000003",
    },
    items: 5,
    total: 8400,
    paymentMethod: "Card",
    paymentStatus: "paid",
    status: "processing",
    address: "Mirpur 10, Block C, Dhaka",
    createdAt: "2026-04-01T08:00:00Z",
  },
  {
    id: "4",
    orderNumber: "SND-20260401-00264",
    customer: {
      name: "Nusrat Jahan",
      email: "nusrat@email.com",
      phone: "01711000004",
    },
    items: 1,
    total: 420,
    paymentMethod: "COD",
    paymentStatus: "unpaid",
    status: "pending",
    address: "Dhanmondi 27, Dhaka",
    createdAt: "2026-03-31T22:10:00Z",
  },
  {
    id: "5",
    orderNumber: "SND-20260331-00263",
    customer: {
      name: "Hassan Ali",
      email: "hassan@email.com",
      phone: "01711000005",
    },
    items: 4,
    total: 5200,
    paymentMethod: "bKash",
    paymentStatus: "paid",
    status: "confirmed",
    address: "Uttara Sector 7, Dhaka",
    createdAt: "2026-03-31T18:45:00Z",
  },
  {
    id: "6",
    orderNumber: "SND-20260331-00262",
    customer: {
      name: "Fatema Begum",
      email: "fatema@email.com",
      phone: "01711000006",
    },
    items: 2,
    total: 1100,
    paymentMethod: "Nagad",
    paymentStatus: "refunded",
    status: "cancelled",
    address: "Mohammadpur, Dhaka",
    createdAt: "2026-03-31T16:30:00Z",
  },
  {
    id: "7",
    orderNumber: "SND-20260331-00261",
    customer: {
      name: "Rahim Uddin",
      email: "rahim@email.com",
      phone: "01711000007",
    },
    items: 6,
    total: 3780,
    paymentMethod: "Bank",
    paymentStatus: "paid",
    status: "delivered",
    address: "Tejgaon Industrial, Dhaka",
    createdAt: "2026-03-31T14:00:00Z",
  },
  {
    id: "8",
    orderNumber: "SND-20260330-00260",
    customer: {
      name: "Sultana Parvin",
      email: "sultan@email.com",
      phone: "01711000008",
    },
    items: 3,
    total: 2900,
    paymentMethod: "bKash",
    paymentStatus: "paid",
    status: "shipped",
    address: "Bashundhara R/A, Dhaka",
    createdAt: "2026-03-31T11:20:00Z",
  },
  {
    id: "9",
    orderNumber: "SND-20260330-00259",
    customer: {
      name: "Anwar Hossain",
      email: "anwar@email.com",
      phone: "01711000009",
    },
    items: 7,
    total: 14200,
    paymentMethod: "Card",
    paymentStatus: "paid",
    status: "delivered",
    address: "Gulshan-2, Dhaka",
    createdAt: "2026-03-30T15:00:00Z",
  },
  {
    id: "10",
    orderNumber: "SND-20260330-00258",
    customer: {
      name: "Lovely Akter",
      email: "lovely@email.com",
      phone: "01711000010",
    },
    items: 2,
    total: 680,
    paymentMethod: "COD",
    paymentStatus: "unpaid",
    status: "pending",
    address: "Cantonment, Dhaka",
    createdAt: "2026-03-30T10:00:00Z",
  },
];

// ─── Products ─────────────────────────────────────────────────────────────────
export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  category: string;
  brand: string;
  price: number;
  originalPrice: number;
  stock: number;
  sold: number;
  ratingAvg: number;
  ratingCount: number;
  image: string;
  isActive: boolean;
  isFeatured: boolean;
  isFlashSale: boolean;
  badge?: string;
  createdAt: string;
}

export const adminProducts: AdminProduct[] = [
  {
    id: "1",
    name: "A4 Copy Paper 80gsm - Ream of 500",
    slug: "a4-copy-paper",
    sku: "SKU-PAPER-A4-80",
    category: "Office Supplies",
    brand: "Double A",
    price: 420,
    originalPrice: 500,
    stock: 284,
    sold: 1240,
    ratingAvg: 4.5,
    ratingCount: 128,
    image: "https://placehold.co/60x60/e8212a/fff?text=P",
    isActive: true,
    isFeatured: true,
    isFlashSale: false,
    badge: "hot",
    createdAt: "2025-11-01",
  },
  {
    id: "2",
    name: "Ballpoint Pen Blue - Box of 50",
    slug: "ballpoint-pen",
    sku: "SKU-PEN-BL-50",
    category: "Stationery",
    brand: "Reynolds",
    price: 280,
    originalPrice: 350,
    stock: 156,
    sold: 890,
    ratingAvg: 4.2,
    ratingCount: 64,
    image: "https://placehold.co/60x60/3b82f6/fff?text=P",
    isActive: true,
    isFeatured: false,
    isFlashSale: false,
    badge: "sale",
    createdAt: "2025-11-05",
  },
  {
    id: "3",
    name: "Hand Sanitizer 500ml - Pack of 12",
    slug: "hand-sanitizer",
    sku: "SKU-SANI-500-12",
    category: "Cleaning",
    brand: "Dettol",
    price: 1200,
    originalPrice: 1500,
    stock: 89,
    sold: 670,
    ratingAvg: 4.6,
    ratingCount: 102,
    image: "https://placehold.co/60x60/10b981/fff?text=P",
    isActive: true,
    isFeatured: true,
    isFlashSale: true,
    badge: "hot",
    createdAt: "2025-11-10",
  },
  {
    id: "4",
    name: "Wireless Mouse USB Receiver",
    slug: "wireless-mouse",
    sku: "SKU-MOUSE-WL",
    category: "Electronics",
    brand: "Logitech",
    price: 650,
    originalPrice: 850,
    stock: 43,
    sold: 445,
    ratingAvg: 4.3,
    ratingCount: 87,
    image: "https://placehold.co/60x60/8b5cf6/fff?text=P",
    isActive: true,
    isFeatured: true,
    isFlashSale: true,
    badge: undefined,
    createdAt: "2025-11-15",
  },
  {
    id: "5",
    name: "Stapler Heavy Duty 24/6",
    slug: "stapler-hd",
    sku: "SKU-STAP-HD",
    category: "Office Supplies",
    brand: "Kangaro",
    price: 350,
    originalPrice: 420,
    stock: 112,
    sold: 320,
    ratingAvg: 4.0,
    ratingCount: 39,
    image: "https://placehold.co/60x60/f59e0b/fff?text=P",
    isActive: true,
    isFeatured: false,
    isFlashSale: false,
    badge: undefined,
    createdAt: "2025-11-20",
  },
  {
    id: "6",
    name: "Ergonomic Office Chair",
    slug: "office-chair",
    sku: "SKU-CHAIR-ERG",
    category: "Furniture",
    brand: "Emperor",
    price: 8900,
    originalPrice: 12000,
    stock: 8,
    sold: 67,
    ratingAvg: 4.7,
    ratingCount: 23,
    image: "https://placehold.co/60x60/6366f1/fff?text=P",
    isActive: true,
    isFeatured: true,
    isFlashSale: false,
    badge: "new",
    createdAt: "2026-01-10",
  },
  {
    id: "7",
    name: "Safety Helmet White",
    slug: "safety-helmet",
    sku: "SKU-HELM-WHT",
    category: "Safety",
    brand: "3M",
    price: 480,
    originalPrice: 620,
    stock: 0,
    sold: 234,
    ratingAvg: 4.4,
    ratingCount: 56,
    image: "https://placehold.co/60x60/ef4444/fff?text=P",
    isActive: false,
    isFeatured: false,
    isFlashSale: false,
    badge: undefined,
    createdAt: "2025-12-01",
  },
  {
    id: "8",
    name: "USB Hub 4-Port USB 3.0",
    slug: "usb-hub",
    sku: "SKU-USB-HUB-4",
    category: "Electronics",
    brand: "Ugreen",
    price: 480,
    originalPrice: 620,
    stock: 67,
    sold: 189,
    ratingAvg: 4.1,
    ratingCount: 45,
    image: "https://placehold.co/60x60/06b6d4/fff?text=P",
    isActive: true,
    isFeatured: false,
    isFlashSale: true,
    badge: "new",
    createdAt: "2026-02-14",
  },
  {
    id: "9",
    name: "Correction Tape - Set of 10",
    slug: "correction-tape",
    sku: "SKU-CORR-S10",
    category: "Stationery",
    brand: "Kores",
    price: 450,
    originalPrice: 600,
    stock: 198,
    sold: 412,
    ratingAvg: 4.3,
    ratingCount: 72,
    image: "https://placehold.co/60x60/ec4899/fff?text=P",
    isActive: true,
    isFeatured: false,
    isFlashSale: false,
    badge: "sale",
    createdAt: "2025-12-15",
  },
  {
    id: "10",
    name: "Laptop Stand Adjustable Aluminum",
    slug: "laptop-stand",
    sku: "SKU-LSTND-ALU",
    category: "Electronics",
    brand: "Ugreen",
    price: 920,
    originalPrice: 1400,
    stock: 34,
    sold: 156,
    ratingAvg: 4.8,
    ratingCount: 91,
    image: "https://placehold.co/60x60/14b8a6/fff?text=P",
    isActive: true,
    isFeatured: true,
    isFlashSale: false,
    badge: "hot",
    createdAt: "2026-03-01",
  },
];

// ─── Users ────────────────────────────────────────────────────────────────────
export type UserRole = "customer" | "admin" | "vendor";
export type UserStatus = "active" | "inactive" | "suspended";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  orders: number;
  totalSpent: number;
  rewardPoints: number;
  rewardTier: "bronze" | "silver" | "gold" | "platinum";
  createdAt: string;
  lastActive: string;
}

export const adminUsers: AdminUser[] = [
  {
    id: "1",
    name: "Md. Rafiqul Islam",
    email: "rafiq@email.com",
    phone: "01711000001",
    role: "customer",
    status: "active",
    orders: 12,
    totalSpent: 28400,
    rewardPoints: 284,
    rewardTier: "bronze",
    createdAt: "2025-09-01",
    lastActive: "2026-04-01",
  },
  {
    id: "2",
    name: "Sarah Ahmed",
    email: "sarah@email.com",
    phone: "01711000002",
    role: "customer",
    status: "active",
    orders: 8,
    totalSpent: 19200,
    rewardPoints: 192,
    rewardTier: "bronze",
    createdAt: "2025-10-12",
    lastActive: "2026-04-01",
  },
  {
    id: "3",
    name: "Karim Chowdhury",
    email: "karim@email.com",
    phone: "01711000003",
    role: "customer",
    status: "active",
    orders: 34,
    totalSpent: 87600,
    rewardPoints: 876,
    rewardTier: "silver",
    createdAt: "2025-08-15",
    lastActive: "2026-03-30",
  },
  {
    id: "4",
    name: "Admin User",
    email: "admin@aliflayla.com",
    phone: "01711000010",
    role: "admin",
    status: "active",
    orders: 0,
    totalSpent: 0,
    rewardPoints: 0,
    rewardTier: "platinum",
    createdAt: "2025-01-01",
    lastActive: "2026-04-01",
  },
  {
    id: "5",
    name: "Nusrat Jahan",
    email: "nusrat@email.com",
    phone: "01711000004",
    role: "customer",
    status: "inactive",
    orders: 3,
    totalSpent: 4200,
    rewardPoints: 42,
    rewardTier: "bronze",
    createdAt: "2025-11-20",
    lastActive: "2026-02-10",
  },
  {
    id: "6",
    name: "Hassan Ali",
    email: "hassan@email.com",
    phone: "01711000005",
    role: "vendor",
    status: "active",
    orders: 1,
    totalSpent: 5200,
    rewardPoints: 52,
    rewardTier: "bronze",
    createdAt: "2025-12-05",
    lastActive: "2026-04-01",
  },
  {
    id: "7",
    name: "Fatema Begum",
    email: "fatema@email.com",
    phone: "01711000006",
    role: "customer",
    status: "suspended",
    orders: 5,
    totalSpent: 8900,
    rewardPoints: 0,
    rewardTier: "bronze",
    createdAt: "2025-10-30",
    lastActive: "2026-03-31",
  },
  {
    id: "8",
    name: "Rahim Uddin",
    email: "rahim@email.com",
    phone: "01711000007",
    role: "customer",
    status: "active",
    orders: 21,
    totalSpent: 52400,
    rewardPoints: 524,
    rewardTier: "silver",
    createdAt: "2025-09-18",
    lastActive: "2026-03-31",
  },
  {
    id: "9",
    name: "Anwar Hossain",
    email: "anwar@email.com",
    phone: "01711000009",
    role: "customer",
    status: "active",
    orders: 7,
    totalSpent: 22800,
    rewardPoints: 228,
    rewardTier: "bronze",
    createdAt: "2025-11-01",
    lastActive: "2026-04-01",
  },
  {
    id: "10",
    name: "Lovely Akter",
    email: "lovely@email.com",
    phone: "01711000010",
    role: "customer",
    status: "active",
    orders: 2,
    totalSpent: 1360,
    rewardPoints: 14,
    rewardTier: "bronze",
    createdAt: "2026-01-15",
    lastActive: "2026-03-30",
  },
];

// ─── Categories ───────────────────────────────────────────────────────────────
export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  parentName?: string;
  productCount: number;
  isActive: boolean;
  sortOrder: number;
}
export const adminCategories: AdminCategory[] = [
  {
    id: "1",
    name: "Office Supplies",
    slug: "office-supplies",
    icon: "📎",
    productCount: 324,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "2",
    name: "Electronics",
    slug: "electronics",
    icon: "💻",
    productCount: 218,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "3",
    name: "Cleaning",
    slug: "cleaning",
    icon: "🧹",
    productCount: 156,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "4",
    name: "Safety",
    slug: "safety",
    icon: "🦺",
    productCount: 98,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "5",
    name: "Furniture",
    slug: "furniture",
    icon: "🪑",
    productCount: 67,
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "6",
    name: "Stationery",
    slug: "stationery",
    icon: "✏️",
    productCount: 241,
    isActive: true,
    sortOrder: 6,
  },
  {
    id: "7",
    name: "Packaging",
    slug: "packaging",
    icon: "📦",
    productCount: 183,
    isActive: true,
    sortOrder: 7,
  },
  {
    id: "8",
    name: "Tools",
    slug: "tools",
    icon: "🔧",
    productCount: 112,
    isActive: false,
    sortOrder: 8,
  },
  {
    id: "9",
    name: "Pantry",
    slug: "pantry",
    icon: "🛒",
    productCount: 289,
    isActive: true,
    sortOrder: 9,
  },
  {
    id: "10",
    name: "Medical",
    slug: "medical",
    icon: "💊",
    productCount: 74,
    isActive: true,
    sortOrder: 10,
  },
];

export interface AdminBrand {
  id: string;
  name: string;
  slug: string;
  logo: string;
  productCount: number;
  isActive: boolean;
  isFeatured: boolean;
}
export const adminBrands: AdminBrand[] = [
  {
    id: "1",
    name: "Double A",
    slug: "double-a",
    logo: "https://placehold.co/40x40/e8212a/fff?text=DA",
    productCount: 12,
    isActive: true,
    isFeatured: true,
  },
  {
    id: "2",
    name: "Logitech",
    slug: "logitech",
    logo: "https://placehold.co/40x40/3b82f6/fff?text=LG",
    productCount: 34,
    isActive: true,
    isFeatured: true,
  },
  {
    id: "3",
    name: "3M",
    slug: "3m",
    logo: "https://placehold.co/40x40/ef4444/fff?text=3M",
    productCount: 28,
    isActive: true,
    isFeatured: false,
  },
  {
    id: "4",
    name: "Dettol",
    slug: "dettol",
    logo: "https://placehold.co/40x40/10b981/fff?text=DT",
    productCount: 9,
    isActive: true,
    isFeatured: false,
  },
  {
    id: "5",
    name: "Reynolds",
    slug: "reynolds",
    logo: "https://placehold.co/40x40/f59e0b/fff?text=RN",
    productCount: 16,
    isActive: true,
    isFeatured: false,
  },
  {
    id: "6",
    name: "Kangaro",
    slug: "kangaro",
    logo: "https://placehold.co/40x40/8b5cf6/fff?text=KN",
    productCount: 22,
    isActive: true,
    isFeatured: true,
  },
];

// ─── Banners ──────────────────────────────────────────────────────────────────
export type BannerPlacement =
  | "hero"
  | "promo_side"
  | "category_top"
  | "flash_sale"
  | "popup";
export interface AdminBanner {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  placement: BannerPlacement;
  isActive: boolean;
  sortOrder: number;
  clickCount: number;
  startsAt: string;
  endsAt: string | null;
}
export const adminBanners: AdminBanner[] = [
  {
    id: "1",
    title: "Office Essentials at Wholesale Price",
    subtitle: "Get the best deals on bulk orders",
    image: "https://placehold.co/320x120/e8212a/fff?text=Hero+1",
    link: "/category/office-supplies",
    placement: "hero",
    isActive: true,
    sortOrder: 1,
    clickCount: 1240,
    startsAt: "2026-01-01",
    endsAt: null,
  },
  {
    id: "2",
    title: "Electronics Flash Sale",
    subtitle: "Top brands at unbeatable prices",
    image: "https://placehold.co/320x120/3b82f6/fff?text=Hero+2",
    link: "/category/electronics",
    placement: "hero",
    isActive: true,
    sortOrder: 2,
    clickCount: 987,
    startsAt: "2026-01-01",
    endsAt: null,
  },
  {
    id: "3",
    title: "Safety First",
    subtitle: "PPE Equipment Deals",
    image: "https://placehold.co/320x120/f59e0b/fff?text=Promo+1",
    link: "/category/safety",
    placement: "promo_side",
    isActive: true,
    sortOrder: 1,
    clickCount: 445,
    startsAt: "2026-02-01",
    endsAt: "2026-04-30",
  },
  {
    id: "4",
    title: "Eid Special Offer",
    subtitle: "Up to 30% off storewide",
    image: "https://placehold.co/320x120/10b981/fff?text=Flash+1",
    link: "/offers",
    placement: "flash_sale",
    isActive: false,
    sortOrder: 1,
    clickCount: 0,
    startsAt: "2026-03-27",
    endsAt: "2026-04-05",
  },
  {
    id: "5",
    title: "Cleaning Supplies Megasale",
    subtitle: "Up to 40% off on bulk cleaning",
    image: "https://placehold.co/320x120/8b5cf6/fff?text=Promo+2",
    link: "/category/cleaning",
    placement: "promo_side",
    isActive: true,
    sortOrder: 2,
    clickCount: 312,
    startsAt: "2026-03-01",
    endsAt: "2026-05-31",
  },
];
