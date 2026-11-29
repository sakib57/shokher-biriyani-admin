// admin/src/components/admin/BannerEditor.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  Eye,
  EyeOff,
  GripVertical,
} from "lucide-react";
import { Button, Input, Label } from "@/components/ui/index";
import { toast } from "@/components/ui/index";
import { cn } from "@/lib/utils";
import { Banner } from "@/store/settingsStore";

interface BannerEditorProps {
  title: string;
  description?: string;
  items: Banner[];
  onChange: (items: Banner[]) => void;
  allowCta?: boolean;
  allowBgColor?: boolean;
}

const emptyBanner = (order: number): Banner => ({
  _id:
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `b_${Date.now()}_${Math.random().toString(36).slice(2)}`,
  title: "",
  subtitle: "",
  image: "",
  link: "",
  cta: "Shop Now",
  bgColor: "#000000",
  isActive: true,
  order,
});

export function BannerEditor({
  title,
  description,
  items,
  onChange,
  allowCta = false,
  allowBgColor = false,
}: BannerEditorProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const update = (id: string, patch: Partial<Banner>) =>
    onChange(items.map((b) => (b._id === id ? { ...b, ...patch } : b)));

  const remove = (id: string) => {
    if (!confirm("Delete this banner?")) return;
    onChange(
      items.filter((b) => b._id !== id).map((b, i) => ({ ...b, order: i })),
    );
  };

  const add = () => {
    const next = [...items, emptyBanner(items.length)];
    onChange(next);
    setEditingId(next[next.length - 1]._id);
  };

  const move = (id: string, dir: -1 | 1) => {
    const idx = items.findIndex((b) => b._id === id);
    if (idx < 0) return;
    const next = idx + dir;
    if (next < 0 || next >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    onChange(copy.map((b, i) => ({ ...b, order: i })));
  };

  const toggleActive = (id: string) => {
    const banner = items.find((b) => b._id === id);
    if (!banner) return;
    update(id, { isActive: !banner.isActive });
  };

  const uploadImage = async (id: string, file: File) => {
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD;
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_PRESET;
    if (!cloud || !preset) {
      toast({
        title: "Cloudinary not configured",
        description: "Set NEXT_PUBLIC_CLOUDINARY_CLOUD & _PRESET in .env",
        variant: "destructive",
      });
      return;
    }
    setUploadingId(id);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", preset);
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
        { method: "POST", body: fd },
      );
      const json = await res.json();
      if (!json.secure_url) throw new Error(json.error?.message);
      update(id, { image: json.secure_url });
      toast({ title: "Image uploaded", variant: "success" });
    } catch (e: any) {
      toast({
        title: "Upload failed",
        description: e?.message ?? "Try again",
        variant: "destructive",
      });
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <section className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">{title}</h2>
          {description && (
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            {items.length} banner{items.length !== 1 && "s"} •{" "}
            {items.filter((b) => b.isActive).length} active
          </p>
        </div>
        <Button onClick={add} variant="outline" className="gap-1.5 shrink-0">
          <Plus className="w-4 h-4" /> Add Banner
        </Button>
      </div>

      {/* Empty state */}
      {items.length === 0 && (
        <div className="border-2 border-dashed rounded-lg p-10 text-center">
          <p className="text-sm text-muted-foreground mb-3">No banners yet.</p>
          <Button onClick={add} variant="brand" className="gap-1.5">
            <Plus className="w-4 h-4" /> Add Banner
          </Button>
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {items.map((banner, idx) => {
          const isEditing = editingId === banner._id;
          const isUploading = uploadingId === banner._id;

          return (
            <div
              key={banner._id}
              className={cn(
                "border rounded-lg bg-white overflow-hidden transition-shadow",
                !banner.isActive && "opacity-60",
                isEditing && "ring-2 ring-brand",
              )}
            >
              {/* Row header */}
              <div className="flex items-center gap-3 p-3 bg-gray-50 border-b">
                <GripVertical className="w-4 h-4 text-gray-400 shrink-0" />

                <div className="w-16 h-10 rounded overflow-hidden bg-gray-200 shrink-0 relative">
                  {banner.image ? (
                    <Image
                      src={banner.image}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-500">
                      No image
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {banner.title || "(untitled)"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {banner.link || "no link"}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full font-medium",
                      banner.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-200 text-gray-600",
                    )}
                  >
                    {banner.isActive ? "Active" : "Inactive"}
                  </span>

                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => toggleActive(banner._id)}
                    title={banner.isActive ? "Deactivate" : "Activate"}
                  >
                    {banner.isActive ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => move(banner._id, -1)}
                    disabled={idx === 0}
                    title="Move up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => move(banner._id, 1)}
                    disabled={idx === items.length - 1}
                    title="Move down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => remove(banner._id)}
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                  <Button
                    size="sm"
                    variant={isEditing ? "brand" : "outline"}
                    onClick={() => setEditingId(isEditing ? null : banner._id)}
                  >
                    {isEditing ? "Done" : "Edit"}
                  </Button>
                </div>
              </div>

              {/* Edit form */}
              {isEditing && (
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Title *">
                    <Input
                      value={banner.title}
                      onChange={(e) =>
                        update(banner._id, { title: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Subtitle">
                    <Input
                      value={banner.subtitle}
                      onChange={(e) =>
                        update(banner._id, { subtitle: e.target.value })
                      }
                    />
                  </Field>

                  <Field label="Link URL *">
                    <Input
                      value={banner.link}
                      placeholder="/category/office-supplies"
                      onChange={(e) =>
                        update(banner._id, { link: e.target.value })
                      }
                    />
                  </Field>

                  {allowCta && (
                    <Field label="CTA Text">
                      <Input
                        value={banner.cta ?? ""}
                        onChange={(e) =>
                          update(banner._id, { cta: e.target.value })
                        }
                      />
                    </Field>
                  )}

                  <Field label="Image" className="md:col-span-2">
                    <div className="flex gap-2">
                      <Input
                        value={banner.image}
                        placeholder="https://... or upload →"
                        onChange={(e) =>
                          update(banner._id, { image: e.target.value })
                        }
                      />
                      <label className="shrink-0">
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) uploadImage(banner._id, f);
                            e.target.value = "";
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isUploading}
                          asChild
                        >
                          <span className="cursor-pointer">
                            {isUploading ? (
                              <span className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-gray-600 animate-spin" />
                            ) : (
                              <Upload className="w-4 h-4" />
                            )}
                          </span>
                        </Button>
                      </label>
                    </div>
                    {banner.image && (
                      <div className="mt-2 relative w-full h-32 rounded overflow-hidden bg-gray-100">
                        <Image
                          src={banner.image}
                          alt="preview"
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    )}
                  </Field>

                  {allowBgColor && (
                    <Field label="Background Color">
                      <div className="flex gap-2">
                        <Input
                          type="color"
                          value={banner.bgColor ?? "#000000"}
                          onChange={(e) =>
                            update(banner._id, { bgColor: e.target.value })
                          }
                          className="w-16 p-1 h-10"
                        />
                        <Input
                          value={banner.bgColor ?? ""}
                          onChange={(e) =>
                            update(banner._id, { bgColor: e.target.value })
                          }
                        />
                      </div>
                    </Field>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label className="text-xs font-medium">{label}</Label>
      {children}
    </div>
  );
}
