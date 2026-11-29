import { BannerPlacement } from "@/lib/types";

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
