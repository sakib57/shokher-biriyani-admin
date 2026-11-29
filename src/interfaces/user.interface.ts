export type UserRole = "customer" | "admin" | "vendor";
export type UserStatus = "active" | "inactive" | "suspended";

export interface IAddress {
  label: string;
  fullName: string;
  phone: string;
  streat: string;
  area: string;
  city: string;
  district: string;
  postalCode: string;
  isDefault: string;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  role: UserRole;
  status: UserStatus;
  orders: number;
  addresses: IAddress[];
  isActive: boolean;
  updatedAt: string;
  totalSpent: number;
  rewardPoints: number;
  rewardTier: "bronze" | "silver" | "gold" | "platinum";
  createdAt: string;
  lastActive: string;
}

export interface UserListParams {
  page?: number;
  limit?: number;
  sort?: string;
  status?: string;
  role?: string;
}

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
