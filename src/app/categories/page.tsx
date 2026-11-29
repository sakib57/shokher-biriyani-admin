"use client";

import { useState, useMemo } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  RefreshCw,
  // GripVertical,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { CategoryFormModal } from "@/components/categories/CategoryFormModal";
import {
  ConfirmDialog,
  TableSkeleton,
  ErrorState,
  EmptyState,
  ActiveToggle,
} from "@/components/shared";
import { useFetch } from "@/hooks/useFetch";
import { categoryApi, type Category } from "@/lib/apiService";
import { Button, toast } from "@/components/ui/index";

export default function CategoriesPage() {
  const { data: raw, loading, error, refetch } = useFetch(categoryApi.list, []);

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(),
  );

  // const categories: Category[] = raw ?? [];
  const categories = useMemo(() => raw ?? [], [raw]);

  const filtered = useMemo(() => {
    if (!search.trim()) return categories;
    const q = search.toLowerCase();
    return categories.filter(
      (c) => c.name.toLowerCase().includes(q) || c.slug.includes(q),
    );
  }, [categories, search]);

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (c: Category) => {
    setEditing(c);
    setFormOpen(true);
  };

  const handleToggleActive = async (cat: Category) => {
    setToggling(cat._id);
    try {
      await categoryApi.update(cat._id, { isActive: !cat.isActive });
      toast({
        title: `Category ${cat.isActive ? "deactivated" : "activated"}`,
        variant: "success",
      });
      refetch();
    } catch {
      toast({ title: "Failed to update status", variant: "destructive" });
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await categoryApi.delete(deleteTarget._id);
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

  const handleSaved = () => {
    toast({
      title: editing ? "Category updated" : "Category created",
      variant: "success",
    });
    refetch();
  };

  const toggleCategory = (id: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  // ─── Derived stats ─────────────────────────────────────────────────────────
  // const totalProducts = categories.reduce((s, c) => s + c.productCount, 0);

  return (
    <AdminLayout title="Categories">
      <div className="space-y-5">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">Categories</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {categories.length} categories ·{" "}
              {categories.filter((c) => c.isActive).length} active
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={refetch} title="Refresh" variant="ghost" size="sm">
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
            </Button>
            <Button
              variant="brand"
              size="sm"
              className="gap-2"
              onClick={openAdd}
            >
              <Plus className="w-4 h-4" /> Add Category
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Total Categories", value: categories.length },
            {
              label: "Active",
              value: categories.filter((c) => c.isActive).length,
            },
            {
              label: "Total Products",
              value: categories
                .reduce((s, c) => s + c.productCount, 0)
                .toLocaleString(),
            },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border px-4 py-3">
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
              <p className="text-xl font-black text-gray-900 mt-0.5">
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories by name or slug…"
            className="w-full h-9 pl-9 pr-4 text-sm bg-white border border-gray-200 rounded-md outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all"
          />
        </div>

        {/* Content */}
        {loading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={
              search ? "No categories match your search" : "No categories yet"
            }
            description={
              search ? undefined : "Add your first category to get started."
            }
            action={
              !search && (
                <button
                  onClick={openAdd}
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  + Add Category
                </button>
              )
            }
          />
        ) : (
          <div className="bg-white rounded-xl border overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-12 gap-3 px-4 py-3 border-b bg-gray-50/60 text-[11px] font-semibold uppercase tracking-wide">
              <div className="col-span-1" />
              <div className="col-span-4">Category</div>
              <div className="col-span-2 text-center">Products</div>
              <div className="col-span-2 text-center">Sort</div>
              <div className="col-span-1 text-center">Active</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            {/* Rows */}
            <div className="divide-y divide-gray-100">
              {filtered.map((cat) => {
                const hasChildren = (cat.children?.length ?? 0) > 0;
                const isExpanded = expandedCategories.has(cat._id);

                return (
                  <div key={cat._id}>
                    {/* Parent Category */}
                    <div className="grid grid-cols-12 gap-3 items-center px-4 py-3 hover:bg-gray-50/40 transition-colors">
                      {/*  Expand */}
                      <div className="col-span-1 flex items-center gap-1">
                        {hasChildren && (
                          <div
                            className="hover:bg-gray-100 p-2 rounded-sm"
                            onClick={() => toggleCategory(cat._id)}
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-gray-500" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-gray-500" />
                            )}
                          </div>
                        )}

                        {/* {hasChildren && (
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => toggleCategory(cat._id)}
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-gray-500" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-gray-500" />
                            )}
                          </Button>
                        )} */}
                      </div>

                      {/* Name */}
                      <div className="col-span-4 flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                          {cat.icon}
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">
                            {cat.name}
                          </p>

                          <p className="text-[10px] font-mono text-muted-foreground truncate">
                            {cat.slug}
                          </p>
                        </div>
                      </div>

                      {/* Product count */}
                      <div className="col-span-2 text-center">
                        <span className="text-sm font-bold text-gray-700">
                          {cat.productCount.toLocaleString()}
                        </span>
                      </div>

                      {/* Sort order */}
                      <div className="col-span-2 text-center">
                        <span className="text-sm text-muted-foreground">
                          {cat.sortOrder}
                        </span>
                      </div>

                      {/* Active */}
                      <div className="col-span-1 flex justify-center">
                        <ActiveToggle
                          checked={cat.isActive}
                          onChange={() => handleToggleActive(cat)}
                          loading={toggling === cat._id}
                        />
                      </div>

                      {/* Actions */}
                      <div className="col-span-2 flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(cat)}
                          className="text-muted-foreground hover:text-blue-600 p-1.5 rounded-md hover:bg-blue-50 transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setDeleteTarget(cat)}
                          className="text-muted-foreground hover:text-red-500 p-1.5 rounded-md hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Children */}
                    {isExpanded && hasChildren && (
                      <div className="bg-gray-50/50 border-t border-gray-100">
                        {cat.children.map((child) => (
                          <div
                            key={child._id}
                            className="grid grid-cols-12 gap-3 items-center px-4 py-2.5 hover:bg-gray-100/60 transition-colors"
                          >
                            {/* Empty / indentation */}
                            <div className="col-span-1" />

                            {/* Child Name */}
                            <div className="col-span-4 flex items-center gap-2.5 min-w-0 pl-6">
                              <div className="w-6 h-6 rounded-md bg-white border flex items-center justify-center shrink-0">
                                {child.icon ?? "📁"}
                              </div>

                              <div className="min-w-0">
                                <p className="text-sm text-gray-700 truncate">
                                  {child.name}
                                </p>

                                {child.slug && (
                                  <p className="text-[10px] font-mono text-muted-foreground truncate">
                                    {child.slug}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Child Product count */}
                            <div className="col-span-2 text-center">
                              <span className="text-sm text-gray-600">
                                {child.productCount?.toLocaleString?.() ?? 0}
                              </span>
                            </div>

                            {/* Child Sort */}
                            <div className="col-span-2 text-center">
                              <span className="text-sm text-muted-foreground">
                                {child.sortOrder ?? 0}
                              </span>
                            </div>

                            {/* Child Active */}
                            <div className="col-span-1 flex justify-center">
                              <ActiveToggle
                                checked={child.isActive ?? true}
                                onChange={() => handleToggleActive(child)}
                                loading={toggling === child._id}
                              />
                            </div>

                            {/* Child Actions */}
                            <div className="col-span-2 flex items-center justify-end gap-1">
                              <button
                                onClick={() => openEdit(child)}
                                className="text-muted-foreground hover:text-blue-600 p-1.5 rounded-md hover:bg-blue-50 transition-colors"
                                title="Edit"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => setDeleteTarget(child)}
                                className="text-muted-foreground hover:text-red-500 p-1.5 rounded-md hover:bg-red-50 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 border-t bg-gray-50/40">
              <p className="text-xs text-gray-400">
                Showing {filtered.length} of {categories.length} categories
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit modal */}
      <CategoryFormModal
        open={formOpen}
        editing={editing}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Category?"
        description={
          <>
            Delete <strong>{deleteTarget?.name}</strong>?
            {(deleteTarget?.productCount ?? 0) > 0 && (
              <span className="block mt-1 text-amber-600 font-medium">
                ⚠️ This category has {deleteTarget?.productCount} products.
              </span>
            )}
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
