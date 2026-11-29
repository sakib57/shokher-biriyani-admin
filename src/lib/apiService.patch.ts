// ─────────────────────────────────────────────────────────────────────────────
// PATCH — add/replace these interfaces inside src/lib/apiService.ts
//
// These extend CreateProductPayload with specifications + variants support.
// The productApi.create() and productApi.update() calls already accept
// any object, so no changes needed to the API calls themselves.
// ─────────────────────────────────────────────────────────────────────────────

// Add to your existing apiService.ts — replace the old CreateProductPayload:

export interface ProductSpec {
  key: string;
  value: string;
}

export interface ProductVariant {
  _id?: string;
  name: string; // e.g. "Color" | "Size"
  value: string; // e.g. "Blue"  | "A4"
  sku: string;
  price: number;
  stock: number;
  image?: string;
}

export interface BulkPriceTier {
  minQty: number;
  price: number;
}

// Replace the old CreateProductPayload with this expanded version:
export interface CreateProductPayload {
  name: string;
  slug: string;
  sku: string;
  description: string;
  shortDescription?: string;
  features?: string[];
  category: string;
  brand?: string;
  tags?: string[];

  // Pricing
  price: number;
  originalPrice?: number;
  unit?: string;
  minOrder?: number;
  bulkPricing?: BulkPriceTier[];

  // Media
  thumbnail: string;
  images?: string[];

  // Stock
  stock?: number;

  // Specifications
  specifications?: ProductSpec[];

  // Variants
  hasVariants?: boolean;
  variants?: ProductVariant[];

  // Flags
  isFeatured?: boolean;
  isFlashSale?: boolean;
  isNew?: boolean;
  badge?: string;

  // SEO
  metaTitle?: string;
  metaDescription?: string;
}

// Product already includes these fields on the response side — make sure
// your Product interface also has them:

// Add these fields to your existing Product interface:
//
//   specifications: ProductSpec[];
//   hasVariants:    boolean;
//   variants:       ProductVariant[];
//   bulkPricing:    BulkPriceTier[];
