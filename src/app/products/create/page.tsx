"use client";

// Drop at: src/app/products/new/page.tsx

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { ProductForm } from "@/components/products/ProductForm";
import { productApi } from "@/lib/apiService";
import { toast } from "@/components/ui/index";
import { CreateProductPayload } from "@/interfaces/product.interface";

export default function NewProductPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (data: CreateProductPayload) => {
    if (
      !data.name.trim() ||
      !data.category ||
      !data.price ||
      !data.thumbnail.trim()
    ) {
      setError("Name, category, price, and thumbnail are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await productApi.create(data);
      toast({ title: "Product created successfully!", variant: "success" });
      // Redirect to edit page so admin can upload images immediately
      router.push(`/products/${res.data._id}/edit`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg =
        err?.data?.message ?? err?.message ?? "Failed to create product";
      setError(Array.isArray(msg) ? msg.join(", ") : msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Add Product">
      <div className="max-w-5xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/products"
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Add New Product
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Fill in the details to create a new product
            </p>
          </div>
        </div>

        <ProductForm
          onSave={handleSave}
          onCancel={() => router.push("/products")}
          saving={saving}
          error={error}
        />
      </div>
    </AdminLayout>
  );
}
