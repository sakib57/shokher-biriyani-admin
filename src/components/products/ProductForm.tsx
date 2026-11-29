"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  X,
  Loader2,
  ChevronDown,
  ChevronUp,
  Info,
  Images,
  // ImagePlus,
} from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { categoryApi, brandApi, uploadApi } from "@/lib/apiService";
import { cn, slugify } from "@/lib/utils";
import { Button, toast } from "../ui";
import {
  BulkPrice,
  CreateProductPayload,
  Product,
} from "@/interfaces/product.interface";
import { inputCls } from "@/lib/consts";
import CategoryDropdown from "./CategoryDropdown";
import Image from "next/image";

// ─── Extended types for variants & specs ──────────────────────────────────────
export interface ProductVariant {
  _id?: string;
  name: string; // e.g. "Color" | "Size"
  value: string; // e.g. "Blue"  | "A4"
  sku: string;
  price: number;
  stock: number;
  image?: string;
}

export interface ProductSpec {
  key: string; // e.g. "Weight"
  value: string; // e.g. "80 GSM"
}

interface ProductFormProps {
  initialData?: Product | null;
  onSave: (data: CreateProductPayload) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
  error: string | null;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const BADGE_OPTIONS = [
  { value: "", label: "None" },
  { value: "hot", label: "🔥 Hot" },
  { value: "new", label: "✨ New" },
  { value: "sale", label: "% Sale" },
];

const UNITS = [
  "piece",
  "box",
  "pack",
  "ream",
  "set",
  "dozen",
  "kg",
  "liter",
  "meter",
  "roll",
];

const COMMON_SPECS = [
  "Weight",
  "Dimensions",
  "Color",
  "Material",
  "Brand",
  "Warranty",
  "Country of Origin",
  "Certification",
];

// ─── Section wrapper ──────────────────────────────────────────────────────────
function Section({
  title,
  subtitle,
  children,
  collapsible = false,
  defaultOpen = true,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white rounded-xl border overflow-hidden">
      <button
        type="button"
        onClick={() => collapsible && setOpen((o) => !o)}
        className={cn(
          "w-full flex items-start justify-between px-5 py-4 text-left",
          collapsible && "hover:bg-gray-50/60 transition-colors",
        )}
      >
        <div>
          <h3 className="text-sm font-bold text-gray-900">{title}</h3>
          {subtitle && (
            <p className="text-[11px] text-gray-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {collapsible &&
          (open ? (
            <ChevronUp className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
          ))}
      </button>
      {open && <div className="px-5 pb-5 space-y-4">{children}</div>}
    </div>
  );
}

// ─── Reusable field components ────────────────────────────────────────────────

const labelCls = "block text-xs font-semibold text-gray-700 mb-1";

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5">
        <label className={labelCls}>
          {label}
          {required && <span className="text-red-400 ml-0.5">*</span>}
        </label>
        {hint && (
          <span
            title={hint}
            className="text-gray-300 hover:text-gray-500 cursor-help transition-colors"
          >
            <Info className="w-3 h-3" />
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

// ─── Toggle switch ────────────────────────────────────────────────────────────
function Toggle({
  checked,
  onChange,
  label,
  desc,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  desc?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        {desc && <p className="text-[11px] text-gray-400">{desc}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent",
          "transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand/30",
          checked ? "bg-brand" : "bg-gray-200",
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200",
            checked ? "translate-x-4" : "translate-x-0",
          )}
        />
      </button>
    </div>
  );
}

// ─── Specifications table ─────────────────────────────────────────────────────
function SpecificationsEditor({
  specs,
  onChange,
}: {
  specs: ProductSpec[];
  onChange: (s: ProductSpec[]) => void;
}) {
  const [keyInput, setKeyInput] = useState("");
  const [valueInput, setValueInput] = useState("");

  const add = () => {
    if (!keyInput.trim() || !valueInput.trim()) return;
    onChange([...specs, { key: keyInput.trim(), value: valueInput.trim() }]);
    setKeyInput("");
    setValueInput("");
  };

  const remove = (i: number) => onChange(specs.filter((_, idx) => idx !== i));

  const update = (i: number, field: "key" | "value", val: string) =>
    onChange(specs.map((s, idx) => (idx === i ? { ...s, [field]: val } : s)));

  return (
    <div className="space-y-3">
      {/* Existing specs table */}
      {specs.length > 0 && (
        <div className="rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/80 border-b">
                <th className="px-3 py-2 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide w-2/5">
                  Property
                </th>
                <th className="px-3 py-2 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                  Value
                </th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {specs.map((spec, i) => (
                <tr
                  key={i}
                  className="hover:bg-gray-50/40 transition-colors group"
                >
                  <td className="px-2 py-1.5">
                    <input
                      value={spec.key}
                      onChange={(e) => update(i, "key", e.target.value)}
                      className="w-full h-8 px-2 text-sm border-0 bg-transparent outline-none focus:bg-white focus:border focus:border-brand/40 focus:rounded-md transition-all text-gray-700 font-medium"
                      placeholder="e.g. Weight"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <input
                      value={spec.value}
                      onChange={(e) => update(i, "value", e.target.value)}
                      className="w-full h-8 px-2 text-sm border-0 bg-transparent outline-none focus:bg-white focus:border focus:border-brand/40 focus:rounded-md transition-all text-gray-600"
                      placeholder="e.g. 80 GSM"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      className="text-gray-300 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add new row */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <input
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
            placeholder="Property name (e.g. Weight)"
            className={cn(inputCls, "pr-2")}
            list="spec-suggestions"
          />
          <datalist id="spec-suggestions">
            {COMMON_SPECS.filter((s) => !specs.some((sp) => sp.key === s)).map(
              (s) => (
                <option key={s} value={s} />
              ),
            )}
          </datalist>
        </div>
        <div className="flex-1">
          <input
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
            placeholder="Value (e.g. 80 GSM)"
            className={inputCls}
          />
        </div>
        <button
          type="button"
          onClick={add}
          disabled={!keyInput.trim() || !valueInput.trim()}
          className="h-9 px-3 bg-brand text-white text-xs font-bold rounded-lg hover:bg-brand-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Quick-add common specs */}
      {COMMON_SPECS.filter((s) => !specs.some((sp) => sp.key === s)).length >
        0 && (
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] text-gray-400 font-medium self-center">
            Quick add:
          </span>
          {COMMON_SPECS.filter((s) => !specs.some((sp) => sp.key === s))
            .slice(0, 6)
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setKeyInput(s);
                }}
                className="text-[10px] px-2 py-1 rounded-full border border-gray-200 text-gray-500 hover:border-brand/40 hover:text-brand hover:bg-brand/5 transition-colors"
              >
                + {s}
              </button>
            ))}
        </div>
      )}

      {specs.length > 0 && (
        <p className="text-[10px] text-gray-400">
          💡 Click on any cell to edit inline. Changes are saved when you submit
          the form.
        </p>
      )}
    </div>
  );
}

// ─── Variants editor ──────────────────────────────────────────────────────────
const EMPTY_VARIANT: ProductVariant = {
  name: "",
  value: "",
  sku: "",
  price: 0,
  stock: 0,
  image: "",
};

const COMMON_VARIANT_NAMES = [
  "Color",
  "Size",
  "Weight",
  "Pack Size",
  "Material",
  "Voltage",
];

function VariantsEditor({
  variants,
  onChange,
}: {
  variants: ProductVariant[];
  onChange: (v: ProductVariant[]) => void;
}) {
  const addVariant = () => onChange([...variants, { ...EMPTY_VARIANT }]);

  const removeVariant = (i: number) =>
    onChange(variants.filter((_, idx) => idx !== i));

  const updateVariant = <K extends keyof ProductVariant>(
    i: number,
    field: K,
    val: ProductVariant[K],
  ) =>
    onChange(
      variants.map((v, idx) => (idx === i ? { ...v, [field]: val } : v)),
    );

  return (
    <div className="space-y-3">
      {variants.length > 0 ? (
        <div className="space-y-2.5">
          {variants.map((variant, i) => (
            <div
              key={i}
              className="bg-gray-50/60 border border-gray-200 rounded-xl p-4 space-y-3 relative group"
            >
              {/* Variant header */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-600">
                  Variant #{i + 1}
                  {variant.name && variant.value && (
                    <span className="ml-2 font-normal text-brand">
                      — {variant.name}: {variant.value}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => removeVariant(i)}
                  className="text-gray-300 hover:text-red-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Row 1: Name + Value */}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Variant Name" hint="e.g. Color, Size, Pack Size">
                  <input
                    value={variant.name}
                    onChange={(e) => updateVariant(i, "name", e.target.value)}
                    placeholder="e.g. Color"
                    className={inputCls}
                    list={`variant-names-${i}`}
                  />
                  <datalist id={`variant-names-${i}`}>
                    {COMMON_VARIANT_NAMES.map((n) => (
                      <option key={n} value={n} />
                    ))}
                  </datalist>
                </Field>
                <Field label="Variant Value">
                  <input
                    value={variant.value}
                    onChange={(e) => updateVariant(i, "value", e.target.value)}
                    placeholder="e.g. Blue"
                    className={inputCls}
                  />
                </Field>
              </div>

              {/* Row 2: SKU + Price + Stock */}
              <div className="grid grid-cols-3 gap-3">
                <Field label="SKU" required>
                  <input
                    value={variant.sku}
                    onChange={(e) => updateVariant(i, "sku", e.target.value)}
                    placeholder="SKU-BLUE"
                    className={cn(inputCls, "font-mono text-xs")}
                  />
                </Field>
                <Field label="Price (৳)" required>
                  <input
                    type="number"
                    min={0}
                    value={variant.price || ""}
                    onChange={(e) =>
                      updateVariant(i, "price", Number(e.target.value))
                    }
                    placeholder="0"
                    className={inputCls}
                  />
                </Field>
                <Field label="Stock" required>
                  <input
                    type="number"
                    min={0}
                    value={variant.stock || ""}
                    onChange={(e) =>
                      updateVariant(i, "stock", Number(e.target.value))
                    }
                    placeholder="0"
                    className={inputCls}
                  />
                </Field>
              </div>

              {/* Row 3: Image URL */}
              <Field
                label="Variant Image URL"
                hint="Optional — overrides product thumbnail for this variant"
              >
                <input
                  value={variant.image ?? ""}
                  onChange={(e) => updateVariant(i, "image", e.target.value)}
                  placeholder="https://…/blue-variant.jpg"
                  className={inputCls}
                />
              </Field>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center">
          <p className="text-sm text-gray-500 font-medium">
            No variants added yet
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Add variants to offer different colors, sizes, or pack options.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={addVariant}
        className="flex items-center gap-2 w-full h-9 px-4 text-xs font-semibold text-brand border border-brand/30 border-dashed rounded-lg hover:bg-brand/5 hover:border-brand/60 transition-all"
      >
        <Plus className="w-4 h-4" /> Add Variant
      </button>

      {variants.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700 space-y-1">
          <p className="font-semibold">ℹ️ How variants work:</p>
          <ul className="list-disc list-inside space-y-0.5 text-amber-600">
            <li>Each variant has its own SKU, price, and stock level.</li>
            <li>The base product price and stock are used as fallback.</li>
            <li>
              Variant images are optional — leave blank to use the product
              thumbnail.
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Bulk pricing editor ──────────────────────────────────────────────────────

function BulkPricingEditor({
  items,
  onChange,
}: {
  items: BulkPrice[];
  onChange: (v: BulkPrice[]) => void;
}) {
  const add = () => onChange([...items, { minQty: 10, price: 0 }]);
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));
  const update = (i: number, k: keyof BulkPrice, v: number) =>
    onChange(items.map((x, idx) => (idx === i ? { ...x, [k]: v } : x)));

  return (
    <div className="space-y-2.5">
      {items.length > 0 && (
        <div className="rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/80 border-b">
                <th className="px-4 py-2 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                  Min Qty
                </th>
                <th className="px-4 py-2 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                  Price per Unit (৳)
                </th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item, i) => (
                <tr key={i} className="group">
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={1}
                      value={item.minQty}
                      onChange={(e) =>
                        update(i, "minQty", Number(e.target.value))
                      }
                      className="w-full h-8 px-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-brand/60 transition-all"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      value={item.price}
                      onChange={(e) =>
                        update(i, "price", Number(e.target.value))
                      }
                      className="w-full h-8 px-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-brand/60 transition-all"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      className="text-gray-300 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <button
        type="button"
        onClick={add}
        className="flex items-center gap-2 text-xs font-semibold text-brand hover:underline"
      >
        <Plus className="w-3.5 h-3.5" /> Add price tier
      </button>
      {items.length > 0 && (
        <p className="text-[10px] text-gray-400">
          Customers ordering ≥ minQty get the tier price automatically.
        </p>
      )}
    </div>
  );
}

// ─── Main ProductForm ─────────────────────────────────────────────────────────
export function ProductForm({
  initialData,
  onSave,
  onCancel,
  saving,
  error,
}: ProductFormProps) {
  const { data: categories } = useFetch(categoryApi.list, []);

  // ── Form state ──────────────────────────────────────────────────────────────
  const [form, setForm] = useState<CreateProductPayload>({
    name: "",
    bnName: "",
    slug: "",
    description: "",
    bnDescription: "",
    category: "",
    ingredients: [],
    price: 0,
    originalPrice: undefined,
    unit: "piece",
    minOrder: 1,
    thumbnail: "", //"https://cdn.pixabay.com/photo/2022/06/30/13/32/family-7293705_1280.png",
    thumbnailPublicId: "",
    isFeatured: false,
    isNew: false,
    badge: "",
    metaTitle: "",
    metaDescription: "",
  });

  const [slugEdited, setSlugEdited] = useState(false);
  // const [ingredientInput, setIngredientInput] = useState("");
  const [ingredientEnInput, setIngredientEnInput] = useState("");
  const [ingredientBnInput, setIngredientBnInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  // const [thumbnailPublicId, setThumbnailPublicId] = useState("");

  // ── Populate from initialData ───────────────────────────────────────────────
  useEffect(() => {
    if (!initialData) return;
    const cat =
      typeof initialData.category === "object"
        ? initialData.category._id
        : initialData.category;

    setForm({
      name: initialData.name,
      bnName: initialData.bnName,
      slug: initialData.slug,
      description: initialData.description,
      bnDescription: initialData.bnDescription ?? "",
      category: cat ?? "",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ingredients: ((initialData as any).ingredients ?? []).map((item: any) =>
        typeof item === "string"
          ? { name: item, bnName: "" }
          : {
              name: item.name ?? "",
              bnName: item.bnName ?? "",
            },
      ),
      price: initialData.price,
      originalPrice: initialData.originalPrice,
      unit: initialData.unit,
      minOrder: initialData.minOrder,
      thumbnail: initialData.thumbnail,
      thumbnailPublicId: initialData.thumbnailPublicId,
      isFeatured: initialData.isFeatured,
      isNew: initialData.isNew,
      badge: initialData.badge ?? undefined,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      metaTitle: (initialData as any).metaTitle ?? "",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      metaDescription: (initialData as any).metaDescription ?? "",
    });
    setSlugEdited(true);
  }, [initialData]);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const set = <K extends keyof CreateProductPayload>(
    k: K,
    v: CreateProductPayload[K],
  ) => setForm((f) => ({ ...f, [k]: v }));

  const handleNameChange = (val: string) => {
    set("name", val);
    if (!slugEdited) set("slug", slugify(val));
  };

  const addIngredient = () => {
    const name = ingredientEnInput.trim();
    const bnName = ingredientBnInput.trim();

    if (!name && !bnName) return;

    set("ingredients", [...(form.ingredients ?? []), { name, bnName }]);

    setIngredientEnInput("");
    setIngredientBnInput("");
  };

  const removeIngredients = (i: number) => {
    set(
      "ingredients",
      (form.ingredients ?? []).filter((_, idx) => idx !== i),
    );
  };

  const handleThumbnailUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const uploadResp: any = await uploadApi.uploadSingle(files[0]);
      if (uploadResp.success) {
        set("thumbnail", uploadResp.data.url);
        set("thumbnailPublicId", uploadResp.data.publicId);
        toast({ title: `Thumbnail Uploaded`, variant: "success" });
      }

      // refetch();
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleThumbnailDelete = async () => {
    setRemoving(true);
    try {
      const publicId = encodeURIComponent(form.thumbnailPublicId!);
      const deleteResp = await uploadApi.deleteSingle(publicId);
      if (deleteResp?.success) {
        set("thumbnail", "");
        toast({ title: `Thumbnail Removed`, variant: "success" });
      } else {
        toast({ title: `Could not delete Thumbnail`, variant: "destructive" });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setRemoving(false);
    }
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(form);
  };

  const discountPct =
    form.originalPrice && form.originalPrice > form.price
      ? Math.round(
          ((form.originalPrice - form.price) / form.originalPrice) * 100,
        )
      : 0;

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Global error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 font-medium flex items-start gap-2">
          <span className="text-red-400 mt-0.5 shrink-0">⚠</span>
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-5">
        {/* ── Left column (2/3) ───────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-5">
          {/* ── 1. Basic Information ─────────────────────────────────────── */}
          <Section title="Basic Information" subtitle="Core product identity">
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Product Name" required>
                  <input
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Mutton Kacchi"
                    className={inputCls}
                  />
                </Field>

                <Field label="Product Bangla Name" required>
                  <input
                    value={form.bnName}
                    onChange={(e) => set("bnName", e.target.value)}
                    placeholder="e.g. মাটন কাচ্চি"
                    className={inputCls}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field
                  label="Slug"
                  required
                  hint="Used in the URL: /product/your-slug"
                >
                  <input
                    value={form.slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      set("slug", slugify(e.target.value));
                    }}
                    placeholder="a4-copy-paper-80gsm"
                    className={cn(inputCls, "font-mono text-xs text-gray-600")}
                  />
                </Field>
                <Field label="Category" required>
                  <CategoryDropdown
                    categories={categories ?? []}
                    value={form.category}
                    onChange={(value) => set("category", value)}
                  />
                </Field>
              </div>

              <Field label="Description" required>
                <textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  rows={2}
                  placeholder="Detailed product description…"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all resize-none placeholder:text-gray-400"
                />
              </Field>

              <Field
                label="Bangla Description"
                hint="Shown on product cards and search results"
              >
                <textarea
                  value={form.bnDescription}
                  onChange={(e) => set("bnDescription", e.target.value)}
                  rows={2}
                  placeholder="Bangla description"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all resize-none placeholder:text-gray-400"
                />
              </Field>
            </div>
          </Section>

          {/* ── 2. Pricing & Inventory ───────────────────────────────────── */}
          <Section
            title="Pricing & Inventory"
            subtitle="Pricing, stock and wholesale settings"
          >
            <div className="grid grid-cols-2 gap-4">
              <Field label="Selling Price (৳)" required>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={form.price || ""}
                  onChange={(e) => set("price", Number(e.target.value))}
                  placeholder="420"
                  className={inputCls}
                />
              </Field>
              <Field
                label="Original Price (৳)"
                hint="Leave blank if no discount"
              >
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={form.originalPrice ?? ""}
                  onChange={(e) =>
                    set(
                      "originalPrice",
                      e.target.value ? Number(e.target.value) : undefined,
                    )
                  }
                  placeholder="500"
                  className={inputCls}
                />
              </Field>
              <Field
                label="Minimum Order"
                hint="Smallest order quantity allowed"
              >
                <input
                  type="number"
                  min={1}
                  value={form.minOrder}
                  onChange={(e) => set("minOrder", Number(e.target.value))}
                  className={inputCls}
                />
              </Field>
              <Field label="Unit">
                <select
                  value={form.unit}
                  onChange={(e) => set("unit", e.target.value)}
                  className={inputCls}
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Discount indicator */}
            {discountPct > 0 && (
              <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-2.5">
                <span className="text-green-600 font-black text-lg">
                  {discountPct}%
                </span>
                <div className="text-xs text-green-700">
                  <p className="font-semibold">Discount applied</p>
                  <p>
                    Customer saves ৳
                    {((form.originalPrice ?? 0) - form.price).toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            {/* Bulk pricing */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-gray-700">
                  Bulk / Wholesale Pricing
                </label>
                <span className="text-[10px] text-gray-400">
                  Optional — for quantity discounts
                </span>
              </div>
            </div>
          </Section>

          {/* ── 3. Media ─────────────────────────────────────────────────── */}

          <Section
            title="Media"
            subtitle="Thumbnail (upload more images after saving)"
          >
            {/* --- Thumbnail --- */}
            <div className="flex gap-2 justify-between">
              <Field
                label="Thumbnail Image"
                required
                hint="Main image shown in listings and cards"
              >
                <div className="felx flex-col space-y-5">
                  <label
                    className={`w-40 flex items-center gap-1.5 px-3 py-1.5 text-xs justify-center font-semibold text-white rounded-lg cursor-pointer transition-colors ${uploading ? "bg-brand/50 cursor-not-allowed" : "bg-brand hover:bg-brand-dark"}`}
                  >
                    {uploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Images className="w-3.5 h-3.5" />
                    )}
                    {uploading ? "Uploading…" : "Upload One"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleThumbnailUpload}
                      disabled={uploading}
                    />
                  </label>
                  <p className="text-[11px] text-gray-400">
                    After creating the product, use the upload button on the
                    product list to add gallery images.
                  </p>
                </div>
              </Field>

              {form.thumbnail && (
                <div className="relative w-28 h-28 rounded-xl border overflow-hidden bg-gray-50">
                  <Image
                    width={100}
                    height={100}
                    src={form.thumbnail}
                    alt="preview"
                    className="w-full h-full object-contain p-1.5"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <Button
                    type="button"
                    onClick={handleThumbnailDelete}
                    className="absolute top-2 right-2 rounded-full bg-red-500/70 w-8 h-8 text-white"
                    variant="ghost"
                  >
                    <X />
                  </Button>
                  {removing && (
                    <div className="absolute flex flex-col items-center justify-center top-0 left-0 w-full h-full bg-gray-400/70">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span className="text-xs font-semibold">Removing...</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Section>

          {/* ── 6. Ingredients ──────────────────────────────────────────────── */}
          <Section
            title="Key Ingredients"
            subtitle="Bullet points shown in the Description tab"
            collapsible
            defaultOpen={false}
          >
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="English">
                  <input
                    value={ingredientEnInput}
                    onChange={(e) => setIngredientEnInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && (e.preventDefault(), addIngredient())
                    }
                    placeholder="e.g. Basmati Rice"
                    className={inputCls}
                  />
                </Field>

                <Field label="Bangla">
                  <input
                    value={ingredientBnInput}
                    onChange={(e) => setIngredientBnInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && (e.preventDefault(), addIngredient())
                    }
                    placeholder="যেমন: বাসমতি চাল"
                    className={inputCls}
                  />
                </Field>
              </div>

              <button
                type="button"
                onClick={addIngredient}
                disabled={
                  !ingredientEnInput.trim() && !ingredientBnInput.trim()
                }
                className="h-9 px-3 bg-brand text-white text-xs font-bold rounded-lg hover:bg-brand-dark transition-colors disabled:opacity-40 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Ingredient
              </button>

              {(form.ingredients ?? []).length > 0 && (
                <ul className="space-y-2">
                  {form.ingredients.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2 text-sm group"
                    >
                      <span className="text-green-500 text-xs">✓</span>

                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <span className="text-gray-700">
                          {item.name || "—"}
                        </span>
                        <span className="text-gray-600">
                          {item.bnName || "—"}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeIngredients(i)}
                        className="text-gray-300 hover:text-red-400 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Section>

          {/* ── 7. SEO ───────────────────────────────────────────────────── */}
          <Section
            title="SEO"
            subtitle="Search engine metadata"
            collapsible
            defaultOpen={false}
          >
            <Field label="Meta Title" hint="Leave blank to use product name">
              <input
                value={form.metaTitle ?? ""}
                onChange={(e) => set("metaTitle", e.target.value)}
                placeholder="Product name by default"
                className={inputCls}
                maxLength={70}
              />
              <p className="text-[10px] text-gray-400 mt-1">
                {(form.metaTitle ?? "").length}/70 characters
              </p>
            </Field>
            <Field
              label="Meta Description"
              hint="Leave blank to use short description"
            >
              <textarea
                value={form.metaDescription ?? ""}
                onChange={(e) => set("metaDescription", e.target.value)}
                rows={2}
                placeholder="Short description for search results"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all resize-none"
                maxLength={160}
              />
              <p className="text-[10px] text-gray-400 mt-1">
                {(form.metaDescription ?? "").length}/160 characters
              </p>
            </Field>
          </Section>
        </div>

        {/* ── Right column (1/3) — Settings sidebar ───────────────────────── */}
        <div className="space-y-4">
          {/* Actions (sticky) */}
          <div className="bg-white rounded-xl border p-4 space-y-2.5 sticky top-14 z-10">
            <button
              type="submit"
              disabled={saving || uploading}
              className="w-full h-10 bg-brand hover:bg-brand-dark text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {initialData ? "Save Changes" : "Create Product"}
            </button>
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="w-full h-9 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          </div>

          {/* Status */}
          <div className="bg-white rounded-xl border p-4 space-y-3.5">
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">
              Visibility
            </h3>
            <Toggle
              checked={form.isFeatured as boolean}
              onChange={(v) => set("isFeatured", v)}
              label="Featured"
              desc="Show in featured sections"
            />
            <div className="h-px bg-gray-100" />
            <Toggle
              checked={form.isNew as boolean}
              onChange={(v) => set("isNew", v)}
              label="New Arrival"
              desc="Mark as newly added"
            />
          </div>

          {/* Badge */}
          <div className="bg-white rounded-xl border p-4 space-y-2.5">
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">
              Badge
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {BADGE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  onClick={() => set("badge", opt.value as any)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-xs font-semibold border transition-all",
                    (form.badge ?? "") === opt.value
                      ? "bg-brand text-white border-brand"
                      : "bg-gray-50 text-gray-600 border-gray-200 hover:border-brand/40 hover:bg-brand/5",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Summary card */}
          <div className="bg-white rounded-xl border p-4 space-y-2">
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">
              Summary
            </h3>
            {[
              {
                label: "Price",
                value: form.price ? `৳${form.price.toLocaleString()}` : "—",
              },

              { label: "Ingredients", value: (form.ingredients ?? []).length },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-xs">
                <span className="text-gray-400">{label}</span>
                <span className="font-semibold text-gray-700">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
