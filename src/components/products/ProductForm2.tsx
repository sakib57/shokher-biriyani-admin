// "use client";

// // Drop at: src/components/products/ProductForm.tsx

// import { useState, useEffect } from "react";
// import { Plus, X, Loader2 } from "lucide-react";
// import { useFetch } from "@/hooks/useFetch";
// import {
//   categoryApi,
//   brandApi,
//   type CreateProductPayload,
//   type Product,
// } from "@/lib/apiService";
// import Image from "next/image";

// interface ProductFormProps {
//   initialData?: Product | null;
//   onSave: (data: CreateProductPayload) => Promise<void>;
//   onCancel: () => void;
//   saving: boolean;
//   error: string | null;
// }

// function slugify(s: string) {
//   return s
//     .toLowerCase()
//     .replace(/\s+/g, "-")
//     .replace(/[^a-z0-9-]/g, "");
// }

// const BADGE_OPTIONS = [
//   { value: "", label: "None" },
//   { value: "hot", label: "🔥 Hot" },
//   { value: "new", label: "✨ New" },
//   { value: "sale", label: "% Sale" },
// ];

// export function ProductForm({
//   initialData,
//   onSave,
//   onCancel,
//   saving,
//   error,
// }: ProductFormProps) {
//   const { data: categories } = useFetch(categoryApi.list, []);
//   const { data: brands } = useFetch(brandApi.list, []);

//   const [form, setForm] = useState<CreateProductPayload>({
//     name: "",
//     slug: "",
//     sku: "",
//     description: "",
//     shortDescription: "",
//     category: "",
//     brand: "",
//     price: 0,
//     originalPrice: undefined,
//     unit: "piece",
//     minOrder: 1,
//     stock: 0,
//     thumbnail: "",
//     isFeatured: false,
//     isFlashSale: false,
//     isNew: false,
//     badge: "",
//     metaTitle: "",
//     metaDescription: "",
//     features: [],
//     tags: [],
//   });

//   const [slugEdited, setSlugEdited] = useState(false);
//   const [featureInput, setFeatureInput] = useState("");
//   const [tagInput, setTagInput] = useState("");

//   // Populate form if editing
//   useEffect(() => {
//     if (!initialData) return;
//     const cat =
//       typeof initialData.category === "object"
//         ? initialData.category._id
//         : initialData.category;
//     const br =
//       typeof initialData.brand === "object"
//         ? initialData.brand?._id
//         : initialData.brand;
//     setForm({
//       name: initialData.name,
//       slug: initialData.slug,
//       sku: initialData.sku,
//       description: initialData.description,
//       shortDescription: initialData.shortDescription ?? "",
//       category: cat ?? "",
//       brand: br ?? "",
//       price: initialData.price,
//       originalPrice: initialData.originalPrice,
//       unit: initialData.unit,
//       minOrder: initialData.minOrder,
//       stock: initialData.stock,
//       thumbnail: initialData.thumbnail,
//       isFeatured: initialData.isFeatured,
//       isFlashSale: initialData.isFlashSale,
//       isNew: initialData.isNew,
//       badge: initialData.badge ?? "",
//       metaTitle: initialData.metaTitle ?? "",
//       metaDescription: initialData.metaDescription ?? "",
//       features: [...initialData.features],
//       tags: [...initialData.tags],
//     });
//     setSlugEdited(true);
//   }, [initialData]);

//   const set = <K extends keyof CreateProductPayload>(
//     k: K,
//     v: CreateProductPayload[K],
//   ) => setForm((f) => ({ ...f, [k]: v }));

//   const handleName = (val: string) => {
//     set("name", val);
//     if (!slugEdited) set("slug", slugify(val));
//   };

//   const addFeature = () => {
//     if (!featureInput.trim()) return;
//     set("features", [...(form.features ?? []), featureInput.trim()]);
//     setFeatureInput("");
//   };

//   const removeFeature = (i: number) =>
//     set(
//       "features",
//       (form.features ?? []).filter((_, idx) => idx !== i),
//     );

//   const addTag = () => {
//     const t = tagInput.trim().toLowerCase();
//     if (!t || (form.tags ?? []).includes(t)) return;
//     set("tags", [...(form.tags ?? []), t]);
//     setTagInput("");
//   };

//   const removeTag = (t: string) =>
//     set(
//       "tags",
//       (form.tags ?? []).filter((x) => x !== t),
//     );

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     await onSave(form);
//   };

//   const inputCls =
//     "w-full h-9 px-3 text-sm border border-gray-200 rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all";
//   const labelCls = "block text-xs font-semibold text-gray-700 mb-1";

//   return (
//     <form onSubmit={handleSubmit} className="space-y-6">
//       {error && (
//         <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 font-medium">
//           {error}
//         </div>
//       )}

//       <div className="grid lg:grid-cols-3 gap-6">
//         {/* ── Left: main fields ────────────────────────────────────────────── */}
//         <div className="lg:col-span-2 space-y-5">
//           {/* Basic info */}
//           <div className="bg-white rounded-xl border p-5 space-y-4">
//             <h3 className="text-sm font-bold text-gray-900">
//               Basic Information
//             </h3>

//             <div className="space-y-1">
//               <label className={labelCls}>
//                 Product Name <span className="text-red-400">*</span>
//               </label>
//               <input
//                 value={form.name}
//                 onChange={(e) => handleName(e.target.value)}
//                 placeholder="e.g. A4 Copy Paper 80gsm - Ream of 500"
//                 className={inputCls}
//               />
//             </div>

//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-1">
//                 <label className={labelCls}>
//                   Slug <span className="text-red-400">*</span>
//                 </label>
//                 <input
//                   value={form.slug}
//                   onChange={(e) => {
//                     setSlugEdited(true);
//                     set("slug", slugify(e.target.value));
//                   }}
//                   placeholder="a4-copy-paper"
//                   className={`${inputCls} font-mono text-xs text-gray-600`}
//                 />
//               </div>
//               <div className="space-y-1">
//                 <label className={labelCls}>
//                   SKU <span className="text-red-400">*</span>
//                 </label>
//                 <input
//                   value={form.sku}
//                   onChange={(e) => set("sku", e.target.value)}
//                   placeholder="SKU-PAPER-A4-80"
//                   className={`${inputCls} font-mono text-xs`}
//                 />
//               </div>
//             </div>

//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-1">
//                 <label className={labelCls}>
//                   Category <span className="text-red-400">*</span>
//                 </label>
//                 <select
//                   value={form.category}
//                   onChange={(e) => set("category", e.target.value)}
//                   className={inputCls}
//                 >
//                   <option value="">Select category…</option>
//                   {(categories ?? []).map((c) => (
//                     <option key={c._id} value={c._id}>
//                       {c.icon} {c.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//               <div className="space-y-1">
//                 <label className={labelCls}>Brand</label>
//                 <select
//                   value={form.brand ?? ""}
//                   onChange={(e) => set("brand", e.target.value || undefined)}
//                   className={inputCls}
//                 >
//                   <option value="">No brand</option>
//                   {(brands ?? []).map((b) => (
//                     <option key={b._id} value={b._id}>
//                       {b.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             <div className="space-y-1">
//               <label className={labelCls}>
//                 Description <span className="text-red-400">*</span>
//               </label>
//               <textarea
//                 value={form.description}
//                 onChange={(e) => set("description", e.target.value)}
//                 rows={4}
//                 placeholder="Full product description…"
//                 className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all resize-none"
//               />
//             </div>

//             <div className="space-y-1">
//               <label className={labelCls}>Short Description</label>
//               <textarea
//                 value={form.shortDescription}
//                 onChange={(e) => set("shortDescription", e.target.value)}
//                 rows={2}
//                 placeholder="One-line summary for cards…"
//                 className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all resize-none"
//               />
//             </div>
//           </div>

//           {/* Pricing & inventory */}
//           <div className="bg-white rounded-xl border p-5 space-y-4">
//             <h3 className="text-sm font-bold text-gray-900">
//               Pricing & Inventory
//             </h3>
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-1">
//                 <label className={labelCls}>
//                   Selling Price (৳) <span className="text-red-400">*</span>
//                 </label>
//                 <input
//                   type="number"
//                   min={0}
//                   value={form.price}
//                   onChange={(e) => set("price", Number(e.target.value))}
//                   className={inputCls}
//                 />
//               </div>
//               <div className="space-y-1">
//                 <label className={labelCls}>Original Price (৳)</label>
//                 <input
//                   type="number"
//                   min={0}
//                   value={form.originalPrice ?? ""}
//                   onChange={(e) =>
//                     set(
//                       "originalPrice",
//                       e.target.value ? Number(e.target.value) : undefined,
//                     )
//                   }
//                   placeholder="Optional"
//                   className={inputCls}
//                 />
//               </div>
//               <div className="space-y-1">
//                 <label className={labelCls}>
//                   Stock Quantity <span className="text-red-400">*</span>
//                 </label>
//                 <input
//                   type="number"
//                   min={0}
//                   value={form.stock}
//                   onChange={(e) => set("stock", Number(e.target.value))}
//                   className={inputCls}
//                 />
//               </div>
//               <div className="space-y-1">
//                 <label className={labelCls}>Minimum Order</label>
//                 <input
//                   type="number"
//                   min={1}
//                   value={form.minOrder}
//                   onChange={(e) => set("minOrder", Number(e.target.value))}
//                   className={inputCls}
//                 />
//               </div>
//               <div className="space-y-1">
//                 <label className={labelCls}>Unit</label>
//                 <select
//                   value={form.unit}
//                   onChange={(e) => set("unit", e.target.value)}
//                   className={inputCls}
//                 >
//                   {[
//                     "piece",
//                     "box",
//                     "pack",
//                     "ream",
//                     "set",
//                     "dozen",
//                     "kg",
//                     "liter",
//                   ].map((u) => (
//                     <option key={u} value={u}>
//                       {u}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//             {form.price &&
//               form.originalPrice &&
//               form.originalPrice > form.price && (
//                 <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs text-green-700 font-medium">
//                   ✓ Discount:{" "}
//                   {Math.round(
//                     ((form.originalPrice - form.price) / form.originalPrice) *
//                       100,
//                   )}
//                   % off (saving ৳
//                   {(form.originalPrice - form.price).toLocaleString()})
//                 </div>
//               )}
//           </div>

//           {/* Media */}
//           <div className="bg-white rounded-xl border p-5 space-y-4">
//             <h3 className="text-sm font-bold text-gray-900">Thumbnail URL</h3>
//             <div className="space-y-1">
//               <label className={labelCls}>
//                 Thumbnail Image URL <span className="text-red-400">*</span>
//               </label>
//               <input
//                 value={form.thumbnail}
//                 onChange={(e) => set("thumbnail", e.target.value)}
//                 placeholder="https://…/image.jpg"
//                 className={inputCls}
//               />
//             </div>
//             {form.thumbnail && (
//               <div className="relative w-24 h-24 rounded-xl border overflow-hidden bg-gray-50">
//                 <Image
//                   width={100}
//                   height={100}
//                   src={form.thumbnail}
//                   alt="preview"
//                   className="w-full h-full object-contain p-1"
//                   onError={(e) => {
//                     (e.target as HTMLImageElement).style.display = "none";
//                   }}
//                 />
//               </div>
//             )}
//             <p className="text-[11px] text-gray-400">
//               After creating the product, you can upload additional images from
//               the product list via the upload button.
//             </p>
//           </div>

//           {/* Features */}
//           <div className="bg-white rounded-xl border p-5 space-y-3">
//             <h3 className="text-sm font-bold text-gray-900">Key Features</h3>
//             <div className="flex gap-2">
//               <input
//                 value={featureInput}
//                 onChange={(e) => setFeatureInput(e.target.value)}
//                 onKeyDown={(e) =>
//                   e.key === "Enter" && (e.preventDefault(), addFeature())
//                 }
//                 placeholder="Add a feature and press Enter…"
//                 className={`${inputCls} flex-1`}
//               />
//               <button
//                 type="button"
//                 onClick={addFeature}
//                 className="px-3 h-9 bg-brand text-white text-xs font-bold rounded-lg hover:bg-brand-dark transition-colors"
//               >
//                 <Plus className="w-4 h-4" />
//               </button>
//             </div>
//             {(form.features ?? []).length > 0 && (
//               <ul className="space-y-1.5">
//                 {(form.features ?? []).map((f, i) => (
//                   <li
//                     key={i}
//                     className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-sm"
//                   >
//                     <span className="text-green-500 text-xs">✓</span>
//                     <span className="flex-1 text-gray-700">{f}</span>
//                     <button
//                       type="button"
//                       onClick={() => removeFeature(i)}
//                       className="text-gray-300 hover:text-red-400 transition-colors"
//                     >
//                       <X className="w-3.5 h-3.5" />
//                     </button>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </div>

//           {/* Tags */}
//           <div className="bg-white rounded-xl border p-5 space-y-3">
//             <h3 className="text-sm font-bold text-gray-900">Tags</h3>
//             <div className="flex gap-2">
//               <input
//                 value={tagInput}
//                 onChange={(e) => setTagInput(e.target.value)}
//                 onKeyDown={(e) =>
//                   e.key === "Enter" && (e.preventDefault(), addTag())
//                 }
//                 placeholder="Add a tag and press Enter…"
//                 className={`${inputCls} flex-1`}
//               />
//               <button
//                 type="button"
//                 onClick={addTag}
//                 className="px-3 h-9 bg-brand text-white text-xs font-bold rounded-lg hover:bg-brand-dark transition-colors"
//               >
//                 <Plus className="w-4 h-4" />
//               </button>
//             </div>
//             {(form.tags ?? []).length > 0 && (
//               <div className="flex flex-wrap gap-1.5">
//                 {(form.tags ?? []).map((t) => (
//                   <span
//                     key={t}
//                     className="flex items-center gap-1 bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full"
//                   >
//                     #{t}
//                     <button
//                       type="button"
//                       onClick={() => removeTag(t)}
//                       className="text-gray-400 hover:text-red-400 transition-colors"
//                     >
//                       <X className="w-3 h-3" />
//                     </button>
//                   </span>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* SEO */}
//           <div className="bg-white rounded-xl border p-5 space-y-3">
//             <h3 className="text-sm font-bold text-gray-900">SEO</h3>
//             <div className="space-y-1">
//               <label className={labelCls}>Meta Title</label>
//               <input
//                 value={form.metaTitle ?? ""}
//                 onChange={(e) => set("metaTitle", e.target.value)}
//                 placeholder="Leave blank to use product name"
//                 className={inputCls}
//               />
//             </div>
//             <div className="space-y-1">
//               <label className={labelCls}>Meta Description</label>
//               <textarea
//                 value={form.metaDescription ?? ""}
//                 onChange={(e) => set("metaDescription", e.target.value)}
//                 rows={2}
//                 placeholder="Leave blank to use short description"
//                 className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all resize-none"
//               />
//             </div>
//           </div>
//         </div>

//         {/* ── Right: settings sidebar ──────────────────────────────────────── */}
//         <div className="space-y-4">
//           {/* Visibility */}
//           <div className="bg-white rounded-xl border p-5 space-y-4">
//             <h3 className="text-sm font-bold text-gray-900">Visibility</h3>
//             {(
//               [
//                 {
//                   key: "isFeatured" as const,
//                   label: "Featured",
//                   desc: "Shown in featured sections",
//                 },
//                 {
//                   key: "isFlashSale" as const,
//                   label: "Flash Sale",
//                   desc: "Include in flash sale",
//                 },
//                 {
//                   key: "isNew" as const,
//                   label: "New Arrival",
//                   desc: "Show new badge",
//                 },
//               ] as const
//             ).map(({ key, label, desc }) => (
//               <div key={key} className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-gray-800">{label}</p>
//                   <p className="text-[11px] text-gray-400">{desc}</p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() => set(key, !form[key])}
//                   className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ${form[key] ? "bg-brand" : "bg-gray-200"}`}
//                 >
//                   <span
//                     className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${form[key] ? "translate-x-4" : "translate-x-0"}`}
//                   />
//                 </button>
//               </div>
//             ))}
//           </div>

//           {/* Badge */}
//           <div className="bg-white rounded-xl border p-5 space-y-2">
//             <h3 className="text-sm font-bold text-gray-900">Badge</h3>
//             <div className="grid grid-cols-2 gap-2">
//               {BADGE_OPTIONS.map((opt) => (
//                 <button
//                   key={opt.value}
//                   type="button"
//                   // eslint-disable-next-line @typescript-eslint/no-explicit-any
//                   onClick={() => set("badge", opt.value as any)}
//                   className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
//                     (form.badge ?? "") === opt.value
//                       ? "bg-brand text-white border-brand"
//                       : "bg-gray-50 text-gray-600 border-gray-200 hover:border-brand/40"
//                   }`}
//                 >
//                   {opt.label}
//                 </button>
//               ))}
//             </div>
//           </div>

//           {/* Actions */}
//           <div className="space-y-2">
//             <button
//               type="submit"
//               disabled={saving}
//               className="w-full h-10 bg-brand hover:bg-brand-dark text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
//             >
//               {saving && <Loader2 className="w-4 h-4 animate-spin" />}
//               {initialData ? "Save Changes" : "Create Product"}
//             </button>
//             <button
//               type="button"
//               onClick={onCancel}
//               disabled={saving}
//               className="w-full h-10 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
//             >
//               Cancel
//             </button>
//           </div>
//         </div>
//       </div>
//     </form>
//   );
// }
