"use client";

// Drop at: src/app/brands/page.tsx

import { useState, useMemo } from "react";
import Image from "next/image";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  RefreshCw,
  ExternalLink,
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
import { brandApi, type Brand } from "@/lib/apiService";
import { toast } from "@/components/ui/index";

// ─── Inline BrandFormModal ─────────────────────────────────────────────────────
function BrandFormModal({
  open,
  editing,
  onClose,
  onSaved,
}: {
  open: boolean;
  editing: Brand | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    slug: "",
    website: "",
    countryOfOrigin: "",
    description: "",
    isFeatured: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

  useState(() => {
    if (open) {
      if (editing) {
        setForm({
          name: editing.name,
          slug: editing.slug,
          website: editing.website ?? "",
          countryOfOrigin: editing.countryOfOrigin ?? "",
          description: editing.description ?? "",
          isFeatured: editing.isFeatured,
        });
        setSlugEdited(true);
      } else {
        setForm({
          name: "",
          slug: "",
          website: "",
          countryOfOrigin: "",
          description: "",
          isFeatured: false,
        });
        setSlugEdited(false);
      }
      setError(null);
    }
  });

  const set = (k: string, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleName = (v: string) => {
    set("name", v);
    if (!slugEdited) set("slug", slugify(v));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) {
      setError("Name and slug are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editing) await brandApi.update(editing._id, form);
      else await brandApi.create(form);
      onSaved();
      onClose();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg = err?.data?.message ?? err?.message ?? "Save failed";
      setError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-2xl shadow-xl border w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-sm font-bold text-gray-900">
            {editing ? "Edit Brand" : "Add Brand"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <span className="text-lg leading-none">×</span>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}
          {[
            {
              key: "name",
              label: "Brand Name *",
              placeholder: "e.g. Logitech",
              type: "text",
            },
            {
              key: "slug",
              label: "Slug *",
              placeholder: "logitech",
              type: "text",
              mono: true,
            },
            {
              key: "website",
              label: "Website",
              placeholder: "https://brand.com",
              type: "url",
            },
            {
              key: "countryOfOrigin",
              label: "Country of Origin",
              placeholder: "e.g. Bangladesh",
              type: "text",
            },
          ].map(({ key, label, placeholder, type, mono }) => (
            <div key={key} className="space-y-1">
              <label className="text-xs font-semibold text-gray-700">
                {label}
              </label>
              <input
                type={type}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                value={(form as any)[key]}
                onChange={(e) =>
                  key === "name"
                    ? handleName(e.target.value)
                    : key === "slug"
                      ? (setSlugEdited(true),
                        set("slug", slugify(e.target.value)))
                      : set(key, e.target.value)
                }
                placeholder={placeholder}
                className={`w-full h-9 px-3 text-sm border rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all ${mono ? "font-mono text-gray-600" : ""}`}
              />
            </div>
          ))}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-700">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={2}
              placeholder="Optional…"
              className="w-full px-3 py-2 text-sm border rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all resize-none"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => set("isFeatured", e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-brand focus:ring-brand/20"
            />
            <span className="text-sm text-gray-700 font-medium">
              Featured brand
            </span>
          </label>
          <div className="flex gap-2 justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-bold text-white bg-brand hover:bg-brand-dark rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1.5"
            >
              {saving && (
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {editing ? "Save Changes" : "Create Brand"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function BrandsPage() {
  const { data: raw, loading, error, refetch } = useFetch(brandApi.list, []);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);

  const brands = useMemo(() => raw ?? [], [raw]);
  const filtered = useMemo(() => {
    if (!search.trim()) return brands;
    const q = search.toLowerCase();
    return brands.filter(
      (b) => b.name.toLowerCase().includes(q) || b.slug.includes(q),
    );
  }, [brands, search]);

  const handleToggle = async (
    brand: Brand,
    field: "isActive" | "isFeatured",
  ) => {
    setToggling(`${brand._id}-${field}`);
    try {
      await brandApi.update(brand._id, { [field]: !brand[field] });
      toast({ title: "Updated", variant: "success" });
      refetch();
    } catch {
      toast({ title: "Update failed", variant: "destructive" });
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await brandApi.delete(deleteTarget._id);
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

  return (
    <AdminLayout title="Brands">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">Brands</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Manage product brands and manufacturers
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={refetch}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>
            <button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-brand text-white text-xs font-bold rounded-lg hover:bg-brand-dark transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Brand
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Total" value={brands.length} />
          <StatCard
            label="Active"
            value={brands.filter((b) => b.isActive).length}
            color="text-green-600"
          />
          <StatCard
            label="Featured"
            value={brands.filter((b) => b.isFeatured).length}
            color="text-blue-600"
          />
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands…"
            className="w-full h-9 pl-9 pr-4 text-sm bg-white border border-gray-200 rounded-xl outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all"
          />
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={search ? "No brands match" : "No brands yet"}
            action={
              !search && (
                <button
                  onClick={() => setFormOpen(true)}
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  + Add Brand
                </button>
              )
            }
          />
        ) : (
          <div className="bg-white rounded-xl border overflow-hidden">
            <div className="grid grid-cols-12 gap-2 px-4 py-3 border-b bg-gray-50/60 text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
              <div className="col-span-4">Brand</div>
              <div className="col-span-2 text-center">Products</div>
              <div className="col-span-2 text-center">Featured</div>
              <div className="col-span-2 text-center">Active</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>
            <div className="divide-y divide-gray-100">
              {filtered.map((brand) => (
                <div
                  key={brand._id}
                  className="grid grid-cols-12 gap-2 items-center px-4 py-3 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="col-span-4 flex items-center gap-3 min-w-0">
                    <div className="relative w-9 h-9 rounded-lg border bg-gray-50 overflow-hidden shrink-0">
                      {brand.logo ? (
                        <Image
                          src={brand.logo}
                          alt={brand.name}
                          fill
                          className="object-contain p-0.5"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-sm font-black text-gray-400">
                          {brand.name[0]}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {brand.name}
                      </p>
                      <div className="flex items-center gap-1">
                        <p className="text-[10px] font-mono text-gray-400 truncate">
                          {brand.slug}
                        </p>
                        {brand.website && (
                          <a
                            href={brand.website}
                            target="_blank"
                            rel="noreferrer"
                            className="text-gray-300 hover:text-brand transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-sm font-bold text-gray-700">
                      {brand.productCount}
                    </span>
                  </div>
                  <div className="col-span-2 flex justify-center">
                    <ActiveToggle
                      checked={brand.isFeatured}
                      onChange={() => handleToggle(brand, "isFeatured")}
                      loading={toggling === `${brand._id}-isFeatured`}
                    />
                  </div>
                  <div className="col-span-2 flex justify-center">
                    <ActiveToggle
                      checked={brand.isActive}
                      onChange={() => handleToggle(brand, "isActive")}
                      loading={toggling === `${brand._id}-isActive`}
                    />
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-1">
                    <button
                      onClick={() => {
                        setEditing(brand);
                        setFormOpen(true);
                      }}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(brand)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 py-2.5 border-t bg-gray-50/40">
              <p className="text-xs text-gray-400">
                Showing {filtered.length} of {brands.length} brands
              </p>
            </div>
          </div>
        )}
      </div>

      <BrandFormModal
        open={formOpen}
        editing={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          toast({
            title: editing ? "Brand updated" : "Brand created",
            variant: "success",
          });
          refetch();
        }}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Brand?"
        description={
          <>
            Delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.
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
