// admin/src/components/admin/LogoUploadCard.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload, Trash2, ImageIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Label,
} from "@/components/ui/index";
import { toast } from "@/components/ui/index";

interface LogoUploadCardProps {
  logoUrl: string;
  logoAlt: string;
  faviconUrl: string;
  onChange: (patch: {
    logo?: { url?: string; alt?: string };
    favicon?: { url?: string };
  }) => void;
}

export function LogoUploadCard({
  logoUrl,
  logoAlt,
  faviconUrl,
  onChange,
}: LogoUploadCardProps) {
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFav, setUploadingFav] = useState(false);

  const upload = async (
    file: File,
    target: "logo" | "favicon",
  ): Promise<string | null> => {
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD;
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_PRESET;
    if (!cloud || !preset) {
      toast({
        title: "Cloudinary not configured",
        description: "Set NEXT_PUBLIC_CLOUDINARY_CLOUD & _PRESET",
        variant: "destructive",
      });
      return null;
    }

    if (target === "logo") setUploadingLogo(true);
    else setUploadingFav(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", preset);
      fd.append("folder", "aliflayla/branding");
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
        { method: "POST", body: fd },
      );
      const json = await res.json();
      if (!json.secure_url) throw new Error(json.error?.message);
      toast({ title: "Image uploaded", variant: "success" });
      return json.secure_url as string;
    } catch (e: any) {
      toast({
        title: "Upload failed",
        description: e?.message ?? "Try again",
        variant: "destructive",
      });
      return null;
    } finally {
      if (target === "logo") setUploadingLogo(false);
      else setUploadingFav(false);
    }
  };

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="text-sm">Branding</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* ── Logo ──────────────────────────────────────────── */}
        <div className="space-y-2">
          <Label className="text-xs">Logo</Label>
          <div className="flex items-start gap-4">
            {/* Preview */}
            <div className="relative w-32 h-20 rounded-lg border bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={logoAlt || "Logo"}
                  fill
                  className="object-contain p-1"
                  unoptimized
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-gray-400" />
              )}
            </div>

            {/* Controls */}
            <div className="flex-1 space-y-2">
              <div className="flex gap-2">
                <Input
                  value={logoUrl}
                  onChange={(e) => onChange({ logo: { url: e.target.value } })}
                  placeholder="https://... or upload →"
                />
                <label className="shrink-0">
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await upload(f, "logo");
                      if (url) onChange({ logo: { url } });
                      e.target.value = "";
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploadingLogo}
                    asChild
                  >
                    <span className="cursor-pointer">
                      {uploadingLogo ? (
                        <span className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-gray-600 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                    </span>
                  </Button>
                </label>
                {logoUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onChange({ logo: { url: "" } })}
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                )}
              </div>
              <Input
                value={logoAlt}
                onChange={(e) => onChange({ logo: { alt: e.target.value } })}
                placeholder="Alt text (for accessibility)"
              />
              <p className="text-[11px] text-muted-foreground">
                Recommended: transparent PNG, height ~64px
              </p>
            </div>
          </div>
        </div>

        {/* ── Favicon ───────────────────────────────────────── */}
        <div className="space-y-2 pt-3 border-t">
          <Label className="text-xs">Favicon</Label>
          <div className="flex items-start gap-4">
            <div className="relative w-16 h-16 rounded-lg border bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
              {faviconUrl ? (
                <Image
                  src={faviconUrl}
                  alt="Favicon"
                  fill
                  className="object-contain p-1"
                  unoptimized
                />
              ) : (
                <ImageIcon className="w-5 h-5 text-gray-400" />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex gap-2">
                <Input
                  value={faviconUrl}
                  onChange={(e) =>
                    onChange({ favicon: { url: e.target.value } })
                  }
                  placeholder="/favicon.ico or upload →"
                />
                <label className="shrink-0">
                  <input
                    type="file"
                    accept="image/*,.ico"
                    hidden
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await upload(f, "favicon");
                      if (url) onChange({ favicon: { url } });
                      e.target.value = "";
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploadingFav}
                    asChild
                  >
                    <span className="cursor-pointer">
                      {uploadingFav ? (
                        <span className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-gray-600 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                    </span>
                  </Button>
                </label>
                {faviconUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onChange({ favicon: { url: "" } })}
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Recommended: 32×32 or 64×64 PNG/ICO
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
