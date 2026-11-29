// ─────────────────────────────────────────────────────────────────────────────
// Drop this file at:  src/lib/apiService.ts
//
// Prerequisites (already in your admin panel):
//   - src/lib/api.ts        → apiFetch()
//   - src/store/authStore   → JWT injection handled inside apiFetch
// ─────────────────────────────────────────────────────────────────────────────

import { IUser, UserListParams } from "@/interfaces/user.interface";
import { apiFetch, getAccessToken } from "./api";
import {
  IOrder,
  OrderListParams,
  UpdateOrderPayload,
  UpdatePaymentPayload,
} from "@/interfaces/order.interface";
import { IPaginatedResponse } from "@/interfaces";
import {
  CreateProductPayload,
  Product,
  ProductImage,
  ProductListParams,
  UpdateProductPayload,
} from "@/interfaces/product.interface";
import { IUploadResponse } from "@/interfaces/upload.interface";
// import config from "./config";

// ─── Shared ───────────────────────────────────────────────────────────────────
// export interface PaginationMeta {
//   total: number;
//   page: number;
//   limit: number;
//   totalPages: number;
//   hasNextPage: boolean;
//   hasPrevPage: boolean;
// }

// export interface PaginatedResponse<T> {
//   data: T[];
//   items: T[];
//   meta: PaginationMeta;
// }

// ─── Category ─────────────────────────────────────────────────────────────────
export interface Category {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  children: any[];
  _id: string;
  name: string;
  bnName: string;
  slug: string;
  icon: string;
  image?: string;
  description?: string;
  parent?: string | null;
  productCount: number;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryPayload {
  name: string;
  bnName: string;
  slug: string;
  icon?: string;
  image?: string;
  description?: string;
  parentId?: string;
  sortOrder?: number;
}

export interface UpdateCategoryPayload extends Partial<CreateCategoryPayload> {
  isActive?: boolean;
}

export const categoryApi = {
  list: () => apiFetch<Category[]>("/categories?all=true"),

  create: (data: CreateCategoryPayload) =>
    apiFetch<Category>("/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateCategoryPayload) =>
    apiFetch<Category>(`/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) => apiFetch(`/categories/${id}`, { method: "DELETE" }),
};

// ─── Brand ────────────────────────────────────────────────────────────────────
export interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  website?: string;
  countryOfOrigin?: string;
  isFeatured: boolean;
  isActive: boolean;
  productCount: number;
  createdAt: string;
}

export interface CreateBrandPayload {
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  website?: string;
  countryOfOrigin?: string;
  isFeatured?: boolean;
}

export interface UpdateBrandPayload extends Partial<CreateBrandPayload> {
  isActive?: boolean;
}

export const brandApi = {
  list: () => apiFetch<Brand[]>("/brands?all=true"),

  create: (data: CreateBrandPayload) =>
    apiFetch<Brand>("/brands", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateBrandPayload) =>
    apiFetch<Brand>(`/brands/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) => apiFetch(`/brands/${id}`, { method: "DELETE" }),
};

// ─── Product ──────────────────────────────────────────────────────────────────

export const productApi = {
  list: (params: ProductListParams = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") qs.set(k, String(v));
    });
    return apiFetch<IPaginatedResponse<Product>>(`/products?${qs.toString()}`);
  },

  getById: (id: string) => apiFetch<Product>(`/products/${id}`),

  create: (data: CreateProductPayload) =>
    apiFetch<Product>("/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateProductPayload) =>
    apiFetch<Product>(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) => apiFetch(`/products/${id}`, { method: "DELETE" }),

  uploadImages: (id: string, files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append("images", f));
    return apiFetch<{ images: string[]; thumbnail: string }>(
      `/products/${id}/images`,
      {
        method: "POST",
        body: form,
        headers: {}, // let browser set multipart boundary
      },
    );
  },

  updateImages: (id: string, type: string, images: ProductImage[]) => {
    return apiFetch<{ images: string[]; thumbnail: string }>(
      `/products/${id}/images`,
      {
        method: "PATCH",
        body: JSON.stringify({
          type,
          images,
        }),
        headers: {}, // let browser set multipart boundary
      },
    );
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  bulkUpload: async (formData: FormData): Promise<any> => {
    return apiFetch<Product>(`/products/upload/excel`, {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  // Download template
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  downloadTemplate: async (): Promise<any> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const response: any = await apiFetch<Product>(
      `/products/upload/excel/template`,
      {
        method: "GET",
      },
    );
    console.log("YUY", response);
    return response.data.data;
    // const response = await api.get('/products/upload/excel/template', {
    //   responseType: 'blob',
    // });
    // return response;
  },
};

export const orderApi = {
  list: (params: OrderListParams = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") qs.set(k, String(v));
    });
    return apiFetch<IPaginatedResponse<IOrder>>(`/orders?${qs.toString()}`);
  },

  getById: (id: string) => apiFetch<IOrder>(`/orders/${id}`),

  update: (id: string, data: UpdateOrderPayload) =>
    apiFetch<IOrder>(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  updatePayment: (data: UpdatePaymentPayload, id: string) =>
    apiFetch<IOrder>(`/orders/${id}/payment`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};

// =========== User section ==================

export const userApi = {
  list: (params: UserListParams = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") qs.set(k, String(v));
    });
    return apiFetch<IPaginatedResponse<IUser>>(`/user/list?${qs.toString()}`);
  },
};

// ================= Upload Service =======================

export const uploadApi = {
  uploadSingle: async (file: File): Promise<IUploadResponse> => {
    const provider = process.env.NEXT_PUBLIC_IMG_PROVIDER || "local";

    const formData = new FormData();
    formData.append("file", file);

    const url = `${process.env.NEXT_PUBLIC_API_URL}/upload/single?provider=${provider}`;

    try {
      const response = await fetch(url, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      });

      if (!response.ok) {
        let errorMessage = `Upload failed: ${response.status}`;
        try {
          const error = await response.json();
          errorMessage = error.message || errorMessage;
        } catch {
          const text = await response.text();
          if (text) errorMessage = text;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Upload error:", error);
      throw error;
    }
  },

  deleteSingle: async (publicId: string) => {
    try {
      return await apiFetch<boolean>(
        `/upload/${process.env.NEXT_PUBLIC_IMG_PROVIDER}/${publicId}`,
        {
          method: "DELETE",
        },
      );
    } catch (error) {
      console.log("Err", error);
    }
  },

  // ✅ With progress tracking
  uploadWithProgress: (
    file: File,
    onProgress?: (progress: number) => void,
  ): Promise<IUploadResponse> => {
    const provider = process.env.NEXT_PUBLIC_IMG_PROVIDER || "local";
    const formData = new FormData();
    formData.append("file", file);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable && onProgress) {
          const progress = Math.round((event.loaded / event.total) * 100);
          onProgress(progress);
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status === 200) {
          try {
            const data = JSON.parse(xhr.responseText);
            resolve(data);
          } catch {
            reject(new Error("Invalid response format"));
          }
        } else {
          reject(new Error(`Upload failed: ${xhr.status}`));
        }
      });

      xhr.addEventListener("error", () => {
        reject(new Error("Upload failed"));
      });

      const url = `${process.env.NEXT_PUBLIC_API_URL}/upload/single?provider=${provider}`;
      xhr.open("POST", url);
      xhr.setRequestHeader("Authorization", `Bearer ${getAccessToken()}`);
      xhr.send(formData);
    });
  },

  uploadMultiple: async (files: File[]): Promise<IUploadResponse> => {
    const provider = process.env.NEXT_PUBLIC_IMG_PROVIDER || "local";

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append("files", files[i]);
    }

    const url = `${process.env.NEXT_PUBLIC_API_URL}/upload/multiple?provider=${provider}`;

    try {
      const response = await fetch(url, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      });

      if (!response.ok) {
        let errorMessage = `Upload failed: ${response.status}`;
        try {
          const error = await response.json();
          errorMessage = error.message || errorMessage;
        } catch {
          const text = await response.text();
          if (text) errorMessage = text;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Upload error:", error);
      throw error;
    }
  },
};
