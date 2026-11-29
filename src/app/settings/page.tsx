"use client";

import { useEffect, useState } from "react";
import { Save, AlertCircle, RotateCcw } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Label,
  Switch,
  Textarea,
} from "@/components/ui/index";
import { toast } from "@/components/ui/index";
import { apiFetch } from "@/lib/api";
import { SiteSettings } from "@/lib/types";
import { LogoUploadCard } from "@/components/settings/LogoUploadCard";

type FormShape = Pick<
  SiteSettings,
  "logo" | "favicon" | "store" | "order" | "features"
>;

const EMPTY_FORM: FormShape = {
  logo: { url: "", alt: "" },
  favicon: { url: "" },
  store: {
    name: "",
    tagline: "",
    supportEmail: "",
    supportPhone: "",
    address: "",
  },
  order: {
    freeDeliveryThreshold: 0,
    standardDeliveryFee: 0,
    minOrderAmount: 0,
  },
  features: {
    flashSale: false,
    reviews: false,
    rewardPoints: false,
    guestCheckout: false,
    maintenanceMode: false,
  },
};

export default function SettingsPage() {
  const [form, setForm] = useState<FormShape>(EMPTY_FORM);
  const [initial, setInitial] = useState<FormShape>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ── On mount: fetch from backend ─────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await apiFetch<SiteSettings>("/settings/site");
        if (cancelled) return;
        const s = res.data;
        const next: FormShape = {
          logo: {
            url: s.logo?.url ?? "",
            alt: s.logo?.alt ?? "",
          },
          favicon: { url: s.favicon?.url ?? "" },
          store: {
            name: s.store?.name ?? "",
            tagline: s.store?.tagline ?? "",
            supportEmail: s.store?.supportEmail ?? "",
            supportPhone: s.store?.supportPhone ?? "",
            address: s.store?.address ?? "",
          },
          order: {
            freeDeliveryThreshold: s.order?.freeDeliveryThreshold ?? 0,
            standardDeliveryFee: s.order?.standardDeliveryFee ?? 0,
            minOrderAmount: s.order?.minOrderAmount ?? 0,
          },
          features: {
            flashSale: s.features?.flashSale ?? false,
            reviews: s.features?.reviews ?? false,
            rewardPoints: s.features?.rewardPoints ?? false,
            guestCheckout: s.features?.guestCheckout ?? false,
            maintenanceMode: s.features?.maintenanceMode ?? false,
          },
        };
        setForm(next);
        setInitial(next);
      } catch (e: any) {
        toast({
          title: "Failed to load settings",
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

  // ── Helpers ──────────────────────────────────────────────────────────────
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);

  const setLogo = (patch: {
    logo?: { url?: string; alt?: string };
    favicon?: { url?: string };
  }) =>
    setForm((f) => ({
      ...f,
      logo: { ...f.logo, ...(patch.logo ?? {}) },
      favicon: { ...f.favicon, ...(patch.favicon ?? {}) },
    }));

  const setStore = <K extends keyof FormShape["store"]>(
    key: K,
    value: FormShape["store"][K],
  ) => setForm((f) => ({ ...f, store: { ...f.store, [key]: value } }));

  const setOrder = <K extends keyof FormShape["order"]>(
    key: K,
    value: number,
  ) => setForm((f) => ({ ...f, order: { ...f.order, [key]: value } }));

  const setFeature = <K extends keyof FormShape["features"]>(
    key: K,
    value: boolean,
  ) => setForm((f) => ({ ...f, features: { ...f.features, [key]: value } }));

  // ── Save ────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!form.store.name.trim()) {
      toast({ title: "Store name is required", variant: "destructive" });
      return;
    }
    if (
      form.store.supportEmail &&
      !/^\S+@\S+\.\S+$/.test(form.store.supportEmail)
    ) {
      toast({ title: "Invalid support email", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      await apiFetch("/settings/site", {
        method: "PUT",
        body: JSON.stringify({ value: form }),
      });
      setInitial(form);
      toast({ title: "Settings saved!", variant: "success" });
    } catch (e: any) {
      toast({
        title: "Save failed",
        description: e?.message ?? "Try again",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // ── Loading state ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <AdminLayout title="Settings">
        <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
          <span className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-gray-600 animate-spin" />
          Loading settings…
        </div>
      </AdminLayout>
    );
  }

  // ── UI ──────────────────────────────────────────────────────────────────
  return (
    <AdminLayout title="Settings">
      <div className="max-w-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">Site Settings</h2>
        </div>

        <LogoUploadCard
          logoUrl={form.logo.url}
          logoAlt={form.logo.alt}
          faviconUrl={form.favicon.url}
          onChange={setLogo}
        />

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-sm">Store Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Store Name *</Label>
              <Input
                value={form.store.name}
                onChange={(e) => setStore("name", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Tagline</Label>
              <Input
                value={form.store.tagline}
                onChange={(e) => setStore("tagline", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Support Email</Label>
                <Input
                  type="email"
                  value={form.store.supportEmail}
                  onChange={(e) => setStore("supportEmail", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Support Phone</Label>
                <Input
                  value={form.store.supportPhone}
                  onChange={(e) => setStore("supportPhone", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Address</Label>
              <Textarea
                value={form.store.address}
                onChange={(e) => setStore("address", e.target.value)}
                className="min-h-[70px]"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-sm">Order Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Free Delivery Threshold (৳)</Label>
              <Input
                type="number"
                min={0}
                value={form.order.freeDeliveryThreshold}
                onChange={(e) =>
                  setOrder("freeDeliveryThreshold", Number(e.target.value) || 0)
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Standard Delivery Fee (৳)</Label>
              <Input
                type="number"
                min={0}
                value={form.order.standardDeliveryFee}
                onChange={(e) =>
                  setOrder("standardDeliveryFee", Number(e.target.value) || 0)
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Minimum Order Amount (৳)</Label>
              <Input
                type="number"
                min={0}
                value={form.order.minOrderAmount}
                onChange={(e) =>
                  setOrder("minOrderAmount", Number(e.target.value) || 0)
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-sm">Feature Toggles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(
              [
                {
                  key: "flashSale",
                  label: "Flash Sale",
                  desc: "Show flash sale section on homepage",
                },
                {
                  key: "reviews",
                  label: "Reviews",
                  desc: "Allow customers to post product reviews",
                },
                {
                  key: "rewardPoints",
                  label: "Reward Points",
                  desc: "Enable reward points system",
                },
                {
                  key: "guestCheckout",
                  label: "Guest Checkout",
                  desc: "Allow checkout without account",
                },
                {
                  key: "maintenanceMode",
                  label: "Maintenance Mode",
                  desc: "Put storefront in maintenance mode",
                },
              ] as const
            ).map((f) => (
              <div key={f.key} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">{f.label}</p>
                  <p className="text-[11px] text-muted-foreground">{f.desc}</p>
                </div>
                <Switch
                  checked={form.features[f.key]}
                  onCheckedChange={(v) => setFeature(f.key, v)}
                />
              </div>
            ))}
            {form.features.maintenanceMode && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 mt-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Warning:</strong> Storefront will be inaccessible to
                  customers.
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center justify-between gap-3 pt-2">
          <Button
            variant="outline"
            onClick={() => setForm(initial)}
            disabled={!dirty || saving}
            className="gap-1.5"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </Button>
          <div className="flex items-center gap-3">
            {dirty && (
              <span className="text-xs text-amber-700">Unsaved changes</span>
            )}
            <Button
              variant="brand"
              className="gap-2 min-w-[150px]"
              onClick={handleSave}
              disabled={saving || !dirty}
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
