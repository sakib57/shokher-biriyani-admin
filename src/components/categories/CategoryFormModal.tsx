"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import {
  categoryApi,
  type Category,
  type CreateCategoryPayload,
} from "@/lib/apiService";

const EMOJI_SUGGESTIONS = [
  "📎", // office supplies
  "💻", // laptop / computers
  "🧹", // cleaning products
  "🦺", // sefty gears
  "🪑", // wooden furniture
  "✏️", // statuinaries
  "📦",
  "🔧", // hardware
  "🛒", // all products
  "💊", // medicine
  "🍳", // cooking ware
  "👕", // dress / fashion
  "🎁",
  "🔒",
  "📱", // phone / tablets
  "🖥️", // desktop / electronics
  "🧰", // tools / hardware
  "🪛", // repair tools
  "🧴", // personal care / cosmetics
  "🧼", // cleaning products
  "🧻", // household essentials
  "🛏️", // furniture / bedroom
  "🪞", // home decor
  "🖼️", // wall art / decor
  "💡", // lighting
  "🔌", // electrical
  "🎧", // audio
  "⌚", // watches / accessories
  "👟", // shoes
  "👜", // bags
  "🕶️", // fashion accessories
  "🍔", // food
  "🥤", // beverages
  "🍼", // baby products
  "🐶", // pet supplies
  "🏠", // home
  "🚗", // automotive
  "🚲", // sports / outdoor
  "🏋️", // fitness
  "🎮", // gaming
  "📚", // books
  "🧸", // toys
  "🌿", // gardening
  "🧊", // appliances / cooling
  "🛁", // bathroom
];

interface Props {
  open: boolean;
  editing: Category | null;
  onClose: () => void;
  onSaved: () => void;
}

const EMPTY: CreateCategoryPayload = {
  name: "",
  bnName: "",
  slug: "",
  icon: "📦",
  description: "",
  sortOrder: 0,
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export function CategoryFormModal({ open, editing, onClose, onSaved }: Props) {
  const [form, setForm] = useState<CreateCategoryPayload>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slugEdited, setSlugEdited] = useState(false);

  useEffect(() => {
    if (open) {
      if (editing) {
        setForm({
          name: editing.name,
          bnName: editing.bnName,
          slug: editing.slug,
          icon: editing.icon,
          description: editing.description ?? "",
          sortOrder: editing.sortOrder,
        });
        setSlugEdited(true);
      } else {
        setForm(EMPTY);
        setSlugEdited(false);
      }
      setError(null);
    }
  }, [open, editing]);

  const set = (k: keyof CreateCategoryPayload, v: string | number) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleNameChange = (val: string) => {
    set("name", val);
    if (!slugEdited) set("slug", slugify(val));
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
      if (editing) {
        await categoryApi.update(editing._id, form);
      } else {
        await categoryApi.create(form);
      }
      onSaved();
      onClose();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg = err?.data?.message ?? err?.message ?? "Save failed";
      setError(Array.isArray(msg) ? msg.join(", ") : msg);
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;
  // Hello world
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-xl shadow-xl border w-full max-w-md mx-4 overflow-hidden h-[520px] overflow-y-auto scroll-smooth scrollbar-hide">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-sm font-bold text-gray-900">
            {editing ? "Edit Category" : "Add New Category"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {/* Icon picker */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">Icon</label>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gray-50 border flex items-center justify-center text-2xl shrink-0">
                {form.icon}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {EMOJI_SUGGESTIONS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => set("icon", e)}
                    className={`w-8 h-8 rounded-lg text-base transition-colors ${
                      form.icon === e
                        ? "bg-brand/10 ring-1 ring-brand"
                        : "bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
              <input
                value={form.icon}
                onChange={(e) => set("icon", e.target.value)}
                maxLength={4}
                className="w-14 text-center text-xl border rounded-lg px-2 py-1 outline-none focus:border-brand text-gray-700"
                placeholder="✏️"
              />
            </div>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">
              Name <span className="text-red-400">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Kacchi"
              className="w-full h-9 px-3 text-sm border rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all"
            />
          </div>

          {/* Bangla Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">
              Bangla Name <span className="text-red-400">*</span>
            </label>
            <input
              value={form.bnName}
              onChange={(e) => set("bnName", e.target.value)}
              placeholder="e.g. কাচ্চি"
              className="w-full h-9 px-3 text-sm border rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all"
            />
          </div>

          {/* Slug */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">
              Slug <span className="text-red-400">*</span>
            </label>
            <input
              value={form.slug}
              onChange={(e) => {
                setSlugEdited(true);
                set("slug", slugify(e.target.value));
              }}
              placeholder="office-supplies"
              className="w-full h-9 px-3 text-sm font-mono border rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all text-gray-600"
            />
            <p className="text-[10px] text-gray-400">
              Used in URL: /category/<strong>{form.slug || "..."}</strong>
            </p>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Optional description..."
              rows={2}
              className="w-full px-3 py-2 text-sm border rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all resize-none"
            />
          </div>

          {/* Sort order */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">
              Sort Order
            </label>
            <input
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) => set("sortOrder", Number(e.target.value))}
              className="w-24 h-9 px-3 text-sm border rounded-lg outline-none focus:border-brand transition-all"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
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
              {editing ? "Save Changes" : "Create Category"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
