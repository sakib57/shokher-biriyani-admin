"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Plus, X } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { ProductForm } from "@/components/products/ProductForm";
import { TableSkeleton, ErrorState } from "@/components/shared";
import { useFetch } from "@/hooks/useFetch";
import { productApi } from "@/lib/apiService";
import { toast } from "@/components/ui/index";
import { CreateProductPayload } from "@/interfaces/product.interface";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    data: productRes,
    loading,
    error: loadError,
    refetch,
  } = useFetch(() => productApi.getById(id), [id]);

  const product = productRes;

  const handleSave = async (data: CreateProductPayload) => {
    if (!data.name.trim() || !data.category || !data.price) {
      setError("Name, SKU, category, and price are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await productApi.update(id, data);
      toast({ title: "Product updated!", variant: "success" });
      router.push("/products");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg = err?.data?.message ?? err?.message ?? "Update failed";
      setError(Array.isArray(msg) ? msg.join(", ") : msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <AdminLayout title="Edit Product">
        <TableSkeleton rows={6} cols={3} />
      </AdminLayout>
    );
  if (loadError || !product)
    return (
      <AdminLayout title="Edit Product">
        <ErrorState
          message={loadError ?? "Product not found"}
          onRetry={refetch}
        />
      </AdminLayout>
    );

  return (
    <AdminLayout title="Edit Product">
      <div className="max-w-5xl">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link
              href="/products"
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <h2 className="text-base font-bold text-gray-900 line-clamp-1">
                {product.name}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/products/create"
              className="flex items-center gap-2 px-4 py-2 bg-brand text-white text-xs font-bold rounded-md hover:bg-brand-dark transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Product
            </Link>
          </div>
        </div>

        <ProductForm
          initialData={product}
          onSave={handleSave}
          onCancel={() => router.push("/products")}
          saving={saving}
          error={error}
        />
      </div>
    </AdminLayout>
  );
}
