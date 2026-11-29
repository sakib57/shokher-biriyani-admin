export interface BulkPrice {
  minQty: number;
  price: number;
}

export interface Ingredient {
  name: string;
  bnName: string;
}

export interface ProductImage {
  url: string;
  publicId: string;
}

export interface Product {
  _id: string;
  name: string;
  bnName: string;
  slug: string;
  description: string;
  bnDescription?: string;
  ingredients: Ingredient[];
  category: { _id: string; name: string; slug: string } | string;
  tags: string[];
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  unit: string;
  minOrder: number;
  thumbnail: string;
  thumbnailPublicId: string;
  ratingAvg: number;
  ratingCount: number;
  isFeatured: boolean;
  isNew: boolean;
  badge?: "hot" | "new" | "sale" | null;
  metaTitle?: string;
  metaDescription?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductIngredient {
  name: string;
  bnName: string;
}

export interface ProductListParams {
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  brand?: string;
  sort?: string;
  isFeatured?: boolean;
  isFlashSale?: boolean;
  notInStock?: boolean;
}

export interface CreateProductPayload {
  name: string;
  bnName: string;
  slug: string;
  description: string;
  bnDescription?: string;
  ingredients: ProductIngredient[];
  category: string;
  price: number;
  originalPrice?: number;
  unit?: string;
  minOrder?: number;
  thumbnail: string;
  thumbnailPublicId?: string;
  isFeatured?: boolean;
  isNew?: boolean;
  badge?: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface UpdateProductPayload extends Partial<CreateProductPayload> {
  isActive?: boolean;
}

export interface ProductListParams {
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  brand?: string;
  sort?: string;
  isFeatured?: boolean;
  isFlashSale?: boolean;
  notInStock?: boolean;
}
