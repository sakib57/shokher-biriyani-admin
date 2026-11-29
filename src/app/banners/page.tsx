"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  MousePointerClick,
  Upload,
  Save,
  RotateCcw,
} from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import {
  Badge,
  Button,
  Switch,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/index";
import { toast } from "@/components/ui/index";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Banner, BannerPlacement, SiteSettings } from "@/lib/types";

const PLACEMENT_LABELS: Record<BannerPlacement, string> = {
  hero: "Hero Slider",
  promo_side: "Promo Side",
  category_top: "Category Top",
  flash_sale: "Flash Sale",
  popup: "Popup",
};

const PLACEMENT_BADGE: Record<
  BannerPlacement,
  "info" | "success" | "warning" | "purple" | "secondary"
> = {
  hero: "info",
  promo_side: "success",
  category_top: "warning",
  flash_sale: "destructive" as "warning",
  popup: "purple",
};

const PLACEMENTS: BannerPlacement[] = [
  "hero",
  "promo_side",
  "flash_sale",
  "category_top",
  "popup",
];

const emptyForm = () => ({
  title: "",
  subtitle: "",
  image: "",
  link: "/",
  cta: "Shop Now",
  bgColor: "#000000",
  placement: "hero" as BannerPlacement,
  sortOrder: "1",
  startsAt: "",
  endsAt: "",
});

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [initial, setInitial] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Banner | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Banner | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [uploading, setUploading] = useState(false);

  // ── On mount: fetch from backend ─────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await apiFetch<SiteSettings>("/settings/site");
        if (cancelled) return;
        const list = res.data.banners ?? [];
        setBanners(list);
        setInitial(list);
      } catch (e: any) {
        toast({
          title: "Failed to load banners",
          description: e?.message,
          variant: "destructive",
        });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const dirty = useMemo(
    () => JSON.stringify(banners) !== JSON.stringify(initial),
    [banners, initial],
  );

  const openAdd = () => {
    setForm(emptyForm());
    setEditTarget(null);
    setShowForm(true);
  };

  const openEdit = (b: Banner) => {
    setForm({
      title: b.title,
      subtitle: b.subtitle ?? "",
      image: b.image,
      link: b.link,
      cta: b.cta ?? "Shop Now",
      bgColor: b.bgColor ?? "#000000",
      placement: b.placement,
      sortOrder: String(b.sortOrder),
      startsAt: b.startsAt ?? "",
      endsAt: b.endsAt ?? "",
    });
    setEditTarget(b);
    setShowForm(true);
  };

  const handleSaveDialog = () => {
    if (!form.title.trim()) {
      toast({ title: "Title required", variant: "destructive" });
      return;
    }
    if (!form.image.trim()) {
      toast({ title: "Image required", variant: "destructive" });
      return;
    }

    if (editTarget) {
      setBanners((prev) =>
        prev.map((b) =>
          b._id === editTarget._id
            ? {
                ...b,
                title: form.title,
                subtitle: form.subtitle,
                image: form.image,
                link: form.link,
                cta: form.cta,
                bgColor: form.bgColor,
                placement: form.placement,
                sortOrder: Number(form.sortOrder) || 1,
                startsAt: form.startsAt || undefined,
                endsAt: form.endsAt || null,
              }
            : b,
        ),
      );
    } else {
      const nb: Banner = {
        _id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `b_${Date.now()}`,
        title: form.title,
        subtitle: form.subtitle,
        image: form.image,
        link: form.link,
        cta: form.cta,
        bgColor: form.bgColor,
        placement: form.placement,
        isActive: true,
        sortOrder: Number(form.sortOrder) || 1,
        clickCount: 0,
        startsAt: form.startsAt || new Date().toISOString().slice(0, 10),
        endsAt: form.endsAt || null,
      };
      setBanners((prev) => [...prev, nb]);
    }
    setShowForm(false);
  };

  const toggleActive = (id: string) =>
    setBanners((prev) =>
      prev.map((b) => (b._id === id ? { ...b, isActive: !b.isActive } : b)),
    );

  const handleDelete = () => {
    setBanners((prev) => prev.filter((b) => b._id !== deleteTarget?._id));
    setDeleteTarget(null);
  };

  const uploadImage = async (file: File) => {
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD;
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_PRESET;
    if (!cloud || !preset) {
      toast({ title: "Cloudinary not configured", variant: "destructive" });
      return;
    }
    setUploading(true);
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
      setForm((f) => ({ ...f, image: json.secure_url }));
      toast({ title: "Image uploaded", variant: "success" });
    } catch (e: any) {
      toast({
        title: "Upload failed",
        description: e?.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  // ── Save all banners ─────────────────────────────────────────────────────
  const saveAll = async () => {
    setSaving(true);
    try {
      await apiFetch("/settings/site", {
        method: "PUT",
        body: JSON.stringify({ value: { banners } }),
      });
      setInitial(banners);
      toast({ title: "Banners saved!", variant: "success" });
    } catch (e: any) {
      toast({
        title: "Save failed",
        description: e?.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const grouped = PLACEMENTS.map((p) => ({
    placement: p,
    items: banners
      .filter((b) => b.placement === p)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  })).filter((g) => g.items.length > 0);

  const stats = {
    total: banners.length,
    active: banners.filter((b) => b.isActive).length,
    clicks: banners.reduce((s, b) => s + (b.clickCount ?? 0), 0),
    placements: new Set(banners.map((b) => b.placement)).size,
  };

  // ── Loading state ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <AdminLayout title="Banners">
        <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
          <span className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-gray-600 animate-spin" />
          Loading banners…
        </div>
      </AdminLayout>
    );
  }

  // ── UI (rest of your design — unchanged) ────────────────────────────────
  return (
    <AdminLayout title="Banners">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Banners & Sliders
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {banners.length} banners ·{" "}
              {banners.filter((b) => b.isActive).length} active
              {dirty && (
                <span className="ml-2 text-amber-700">• Unsaved changes</span>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setBanners(initial)}
              disabled={!dirty || saving}
              className="gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </Button>
            <Button
              variant="brand"
              size="sm"
              onClick={saveAll}
              disabled={!dirty || saving}
              className="gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? "Saving..." : "Save All"}
            </Button>
            <Button
              variant="brand"
              size="sm"
              className="gap-2"
              onClick={openAdd}
            >
              <Plus className="w-4 h-4" /> Add Banner
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Banners", value: stats.total },
            { label: "Active", value: stats.active },
            { label: "Total Clicks", value: stats.clicks.toLocaleString() },
            { label: "Placements", value: stats.placements },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border px-4 py-3">
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
              <p className="text-xl font-black text-gray-900 mt-0.5">
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {banners.length === 0 && (
          <div className="bg-white rounded-xl border-2 border-dashed p-10 text-center">
            <p className="text-sm text-muted-foreground mb-3">
              No banners yet.
            </p>
            <Button
              variant="brand"
              size="sm"
              className="gap-1.5"
              onClick={openAdd}
            >
              <Plus className="w-4 h-4" /> Add First Banner
            </Button>
          </div>
        )}

        {grouped.map(({ placement, items }) => (
          <div key={placement}>
            <div className="flex items-center gap-2 mb-3">
              <Badge variant={PLACEMENT_BADGE[placement]} className="text-xs">
                {PLACEMENT_LABELS[placement]}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {items.length} banner{items.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="space-y-3">
              {items.map((banner) => (
                <div
                  key={banner._id}
                  className="bg-white rounded-xl border overflow-hidden flex flex-col sm:flex-row"
                >
                  <div className="relative w-full sm:w-48 h-28 shrink-0 bg-gray-100">
                    {banner.image ? (
                      <Image
                        src={banner.image}
                        alt={banner.title}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                        No image
                      </div>
                    )}
                    {!banner.isActive && (
                      <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                        <span className="text-xs font-semibold text-gray-500 bg-white px-2 py-0.5 rounded-full border">
                          Inactive
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 p-4 flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                        {banner.title}
                      </p>
                      {banner.subtitle && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {banner.subtitle}
                        </p>
                      )}
                      <div className="flex items-center gap-3 flex-wrap mt-2">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <ExternalLink className="w-3 h-3" />
                          <span className="font-mono truncate max-w-[120px]">
                            {banner.link}
                          </span>
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MousePointerClick className="w-3 h-3" />
                          {(banner.clickCount ?? 0).toLocaleString()} clicks
                        </span>
                        {banner.startsAt && (
                          <span className="text-xs text-muted-foreground">
                            {formatDate(banner.startsAt)}
                            {banner.endsAt
                              ? ` → ${formatDate(banner.endsAt)}`
                              : " · No end date"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end gap-3 shrink-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-muted-foreground">
                          Active
                        </span>
                        <Switch
                          checked={banner.isActive}
                          onCheckedChange={() => toggleActive(banner._id)}
                        />
                      </div>
                      <div className="flex items-center gap-1 mt-auto">
                        <button
                          onClick={() => openEdit(banner)}
                          className="text-muted-foreground hover:text-blue-600 p-1.5 rounded-md hover:bg-blue-50"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(banner)}
                          className="text-muted-foreground hover:text-red-500 p-1.5 rounded-md hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Banner" : "Add New Banner"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5 col-span-2">
                <Label>Title *</Label>
                <Input
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label>Subtitle</Label>
                <Input
                  value={form.subtitle}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, subtitle: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label>Image *</Label>
                <div className="flex gap-2">
                  <Input
                    value={form.image}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, image: e.target.value }))
                    }
                    placeholder="https://... or upload →"
                  />
                  <label className="shrink-0">
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadImage(f);
                        e.target.value = "";
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={uploading}
                      asChild
                    >
                      <span className="cursor-pointer">
                        {uploading ? (
                          <span className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-gray-600 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                      </span>
                    </Button>
                  </label>
                </div>
                {form.image && (
                  <div className="relative w-full h-28 rounded overflow-hidden bg-gray-100 mt-2">
                    <Image
                      src={form.image}
                      alt="preview"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                )}
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label>Link URL *</Label>
                <Input
                  value={form.link}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, link: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>CTA Text</Label>
                <Input
                  value={form.cta}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, cta: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Background Color</Label>
                <Input
                  type="color"
                  value={form.bgColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, bgColor: e.target.value }))
                  }
                  className="p-1 h-9"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Placement</Label>
                <Select
                  value={form.placement}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, placement: v as BannerPlacement }))
                  }
                >
                  <SelectTrigger className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PLACEMENTS.map((p) => (
                      <SelectItem key={p} value={p}>
                        {PLACEMENT_LABELS[p]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Sort Order</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, sortOrder: e.target.value }))
                  }
                  min="1"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={form.startsAt}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, startsAt: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={form.endsAt}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, endsAt: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
            <Button variant="brand" size="sm" onClick={handleSaveDialog}>
              {editTarget ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Banner?</DialogTitle>
            <DialogDescription>
              Remove{" "}
              <span className="font-semibold">{deleteTarget?.title}</span>? This
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
