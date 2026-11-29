"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Upload,
  RefreshCw,
  Star,
} from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import {
  ConfirmDialog,
  TableSkeleton,
  ErrorState,
  EmptyState,
  ActiveToggle,
  StatCard,
} from "@/components/shared";
import { useFetch } from "@/hooks/useFetch";
import { productApi, categoryApi, uploadApi } from "@/lib/apiService";
import {
  Button,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from "@/components/ui/index";
import { cn, formatPrice, getPageNumbers } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { SORT_OPTIONS } from "@/lib/consts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Field } from "@/components/ui/field";
import { Product, ProductListParams } from "@/interfaces/product.interface";
import { IPaginationMeta } from "@/interfaces";
import { useRouter } from "next/navigation";

export default function ProductsPage() {
  const [params, setParams] = useState<ProductListParams>({
    page: 1,
    limit: 10,
  });
  const [search, setSearch] = useState<string>("");
  const debouncedSearch = useDebounce(search, 500);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [toggling, setToggling] = useState<string | null>(null);
  const [productId, setProductId] = useState<string | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadingForRef = useRef<string | null>(null);

  const router = useRouter();

  // Fetch products with current params
  const fetchProducts = useCallback(() => {
    return productApi.list({ ...params, q: debouncedSearch || undefined });
  }, [params, debouncedSearch]);

  const {
    data: result,
    loading,
    error,
    refetch,
  } = useFetch(fetchProducts, [params, debouncedSearch]);
  // Fetch categories for filter
  const { data: categories } = useFetch(categoryApi.list, []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const products: Product[] = (result as any)?.data ?? [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const meta: IPaginationMeta = (result as any)?.meta;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stats = (result as any)?.stats;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const setParam = (k: keyof ProductListParams, v: any) =>
    setParams((p) => ({ ...p, [k]: v, page: 1 }));

  // ─── Toggle active / featured / flash ─────────────────────────────────────
  const handleToggle = async (
    product: Product,
    field: "isActive" | "isFeatured" | "isFlashSale",
  ) => {
    setToggling(`${product._id}-${field}`);
    try {
      await productApi.update(product._id, {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        [field]: !(product as any)[field],
      });
      toast({ title: "Updated", variant: "success" });
      refetch();
    } catch {
      toast({ title: "Update failed", variant: "destructive" });
    } finally {
      setToggling(null);
    }
  };

  // ─── Delete ───────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const enThumbPublicId = encodeURIComponent(
        deleteTarget.thumbnailPublicId,
      );
      await uploadApi.deleteSingle(enThumbPublicId);

      await productApi.delete(deleteTarget._id);
      toast({ title: `"${deleteTarget.name}" deleted`, variant: "success" });
      setDeleteTarget(null);
      refetch();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast({
        title: err?.data?.message ?? "Delete failed",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const id = uploadingForRef.current;
    if (!files.length || !id) return;

    setProductId(id);
    setUploading(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const uploadResp: any = await uploadApi.uploadMultiple(files);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const imgArray: any = [];
      if (uploadResp.success) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        uploadResp.data.forEach((image: any) => {
          imgArray.push({ url: image.url, publicId: image.publicId });
        });
        const dbUploadResp = await productApi.updateImages(id, "add", imgArray);
        if (dbUploadResp.success) {
          toast({ title: `Images uploaded`, variant: "success" });
        } else {
          toast({
            title: `Images uploaded but could not save into database`,
            variant: "default",
          });
        }
      }
      router.push(`/products/${id}/edit`);
      // refetch();
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const triggerUpload = (productId: string) => {
    uploadingForRef.current = productId;
    fileInputRef.current?.click();
  };

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const categoryName = (c: Product["category"]) =>
    typeof c === "object" ? c.name : c;

  const discountPct = (p: Product) =>
    p.discountPercent
      ? p.discountPercent
      : p.originalPrice && p.originalPrice > p.price
        ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
        : 0;

  const handlePageChange = (page: number) => {
    if (page < 1 || page > (meta.totalPages || 1)) return;
    setParams((p) => ({ ...p, page: page, limit: params.limit }));
    fetchProducts();
  };
  const handlePrevious = () => {
    if (meta.hasPrevPage) {
      handlePageChange(meta.page - 1);
    }
  };
  const handleNext = () => {
    if (meta.hasNextPage) {
      handlePageChange(meta.page + 1);
    }
  };

  return (
    <AdminLayout title="Products">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">Products</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {meta
                ? `${meta.total.toLocaleString()} total products`
                : "Manage your product catalogue"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={refetch}
              title="Refresh"
              variant="outline"
              size="sm"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Link
              href="/products/create"
              className="flex items-center gap-2 px-4 py-2 bg-brand text-white text-xs font-bold rounded-md hover:bg-brand-dark transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Product
            </Link>
            <Link href="/products/upload">
              <Button variant="outline" size="sm" className="gap-2">
                <Upload className="w-4 h-4" />
                Bulk Upload
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        {meta && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Total" value={meta.total} />
            <StatCard
              label="Active"
              value={stats.active}
              color="text-green-600"
            />
            <StatCard
              label="Out of Stock"
              value={stats.outOfStock}
              color="text-red-500"
            />
            <StatCard
              label="Featured"
              value={stats.featured}
              color="text-blue-500"
            />
          </div>
        )}

        {/* Search + Filters */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && refetch()}
              placeholder="Search name, SKU…"
              className="w-full h-9 pl-9 pr-4 text-sm bg-white border border-gray-200 rounded-md outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all"
            />
          </div>

          {/* Category filter */}
          <Select
            value={params.category ?? "all"}
            onValueChange={(value) =>
              setParam("category", value === "all" ? undefined : value)
            }
          >
            <SelectTrigger className="w-32 h-9 bg-white border-gray-200 focus:border-1-brand">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>

            <SelectContent className="bg-white">
              <SelectItem value="all">All Categories</SelectItem>

              {(categories ?? []).map((c) => (
                <SelectItem key={c._id} value={c._id}>
                  {c.icon} {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select
            value={params.sort ?? "default"}
            onValueChange={(value) =>
              setParam("sort", value === "default" ? undefined : value)
            }
          >
            <SelectTrigger className="w-24 h-9 px-3 bg-white  border-gray-200 focus:border-1-brand">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>

            <SelectContent className="bg-white">
              <SelectItem value="default">Default</SelectItem>

              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value || "default"}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Quick filters */}
          {(["isFeatured", "isFlashSale", "notInStock"] as const).map((key) => {
            const labels: Record<string, string> = {
              isFeatured: "Featured",
              isFlashSale: "Flash Sale",
              notInStock: "Out of Stock",
            };
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const active = !!(params as any)[key];
            return (
              <Button
                key={key}
                onClick={() => setParam(key, active ? undefined : true)}
                className={`h-9 px-3 text-sm rounded-md border transition-all ${
                  active
                    ? "bg-brand text-white border-brand"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-200"
                }`}
              >
                {labels[key]}
              </Button>
            );
          })}

          <div>
            <Field orientation="horizontal">
              {/* <FieldLabel className="font-normal text-xs">Show</FieldLabel> */}
              <Select
                value={params?.limit?.toString()}
                onValueChange={(value) => setParams({ limit: Number(value) })}
              >
                <SelectTrigger
                  className="w-20 bg-white"
                  id="select-rows-per-page"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start">
                  <SelectGroup>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <TableSkeleton rows={8} cols={7} />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products found"
            description="Try adjusting your filters or add a new product."
            action={
              <Link
                href="/products/new"
                className="text-xs font-semibold text-brand hover:underline"
              >
                + Add Product
              </Link>
            }
          />
        ) : (
          <div className="bg-white rounded-xl border overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="text-xs">
                <TableHeader className="bg-gray-50/80 uppercase">
                  <TableRow className="hover:bg-transparent border-b">
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Active</TableHead>
                    <TableHead>Featured</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products?.map((product, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2.5">
                          <div className="relative w-10 h-10 rounded-lg border bg-gray-50 overflow-hidden shrink-0">
                            {product.thumbnail ? (
                              <Image
                                src={product.thumbnail}
                                alt={product.name}
                                fill
                                className="object-contain p-0.5"
                                unoptimized
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
                                IMG
                              </div>
                            )}
                            {discountPct(product) > 0 && (
                              <div className="absolute bottom-0 right-0 bg-brand bg-opacity-65  text-white text-[8px] font-bold px-0.5 rounded-tl">
                                -{discountPct(product)}%
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-800 line-clamp-2 leading-snug">
                              {product.name}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{categoryName(product.category)}</TableCell>
                      <TableCell>
                        <p className="text-xs font-bold text-brand">
                          {formatPrice(product.price)}
                        </p>
                        {product.originalPrice &&
                          product.originalPrice > product.price && (
                            <p className="text-[10px] text-gray-400 line-through">
                              {formatPrice(product.originalPrice)}
                            </p>
                          )}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          <span className="text-xs font-semibold text-gray-700">
                            {product.ratingAvg.toFixed(1)}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            ({product.ratingCount})
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <ActiveToggle
                          checked={product.isActive}
                          onChange={() => handleToggle(product, "isActive")}
                          loading={toggling === `${product._id}-isActive`}
                        />
                      </TableCell>
                      <TableCell>
                        <ActiveToggle
                          checked={product.isFeatured}
                          onChange={() => handleToggle(product, "isFeatured")}
                          loading={toggling === `${product._id}-isFeatured`}
                        />
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Link
                            href={`/products/${product._id}/edit`}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => triggerUpload(product._id)}
                            disabled={productId === product._id && uploading}
                            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-40"
                            title="Upload images"
                          >
                            {productId === product._id && uploading ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Upload className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => setDeleteTarget(product)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <hr />
            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className="flex text-sm justify-between text-muted-foreground my-3 px-4">
                <div className="flex gap-2 py-2 text-xs font-medium">
                  <p>
                    {(meta.page - 1) * meta.limit + 1} -{" "}
                    {Math.min(meta.page * meta.limit, meta.total)} of{" "}
                    {meta.total}
                  </p>
                </div>
                <div>
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            handlePrevious();
                          }}
                          className={cn(
                            "text-xs h-8 px-2",
                            !meta.hasPrevPage &&
                              "pointer-events-none opacity-50",
                          )}
                        />
                      </PaginationItem>
                      {getPageNumbers(meta.totalPages, meta.page).map(
                        (page, index) => (
                          <PaginationItem key={index}>
                            {page === "ellipsis" ? (
                              <PaginationEllipsis />
                            ) : (
                              <PaginationLink
                                href="#"
                                onClick={(e) => {
                                  e.preventDefault();
                                  handlePageChange(page as number);
                                }}
                                isActive={page === meta.page}
                                className="text-xs w-8 h-8"
                              >
                                {page}
                              </PaginationLink>
                            )}
                          </PaginationItem>
                        ),
                      )}
                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            handleNext();
                          }}
                          className={cn(
                            "text-xs h-8 px-2",
                            !meta.hasNextPage &&
                              "pointer-events-none opacity-50",
                          )}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Hidden image upload input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Product?"
        description={
          <>
            Permanently delete <strong>{deleteTarget?.name}</strong>? Stock and
            orders referencing this product will not be removed.
          </>
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
}
