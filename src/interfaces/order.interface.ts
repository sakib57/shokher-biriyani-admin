import { OrderStatus } from "@/lib/types";
import { IUser } from "./user.interface";

export interface OrderListParams {
  page?: number;
  limit?: number;
  q?: string;
  sort?: string;
  status?: string;
  paymentStatus?: string;
}

interface IVariant {
  name: string;
  value: string;
  sku: string;
  price: number;
  image?: string;
}

export interface IOrderItems {
  id: string;
  product: string;
  name: string;
  thumbnail: string;
  slug: string;
  sku: string;
  unit: string;
  price: number;
  originalPrice: number;
  quantity: number;
  subtotal: number;
  variant?: IVariant;
}

export interface IDelivaryAddress {
  label: string;
  fullName: string;
  phone: string;
  street: string;
  area: string;
  city: string;
  district: string;
}

export interface IStatusHistory {
  status: string;
  timestamp: Date;
}

export interface IOrder {
  _id: string;
  orderNumber: string;
  user: IUser;
  items: IOrderItems[];
  deliveryAddress: IDelivaryAddress;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  tax: number;
  grandTotal: number;
  couponDiscount: number;
  paymentMethod: string;
  status: OrderStatus;
  statusHistory: IStatusHistory[];
  paymentStatus: string;
  paidAt: Date;
  deliveredAt: Date;
  cancelledAt: Date;
  createdAt: Date;
  updatedAt: Date;
  [key: string]: unknown;
}

export interface UpdateOrderPayload {
  updatedBy: string;
  status?: string;
}

export interface UpdatePaymentPayload {
  paymentStatus: string;
}
