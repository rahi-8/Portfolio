"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Textarea, Card, Badge } from "@/components/ui";
import { ImageUploader } from "@/components/image-uploader";
import { applyColorOverrides, useTheme } from "@/components/providers";

type Site = { title: string; description: string; logoUrl?: string; faviconUrl?: string };
type ThemeValue = {
  preset: "ivory" | "midnight" | "aurora" | "sunset";
  mode: "light" | "dark" | "system";
  overrides: Record<string, string>;
};

const PRESETS = ["ivory", "midnight", "aurora", "sunset"] as const;
const OVERRIDES = ["primary", "accent", "background", "surface", "foreground", "border"] as const;

export default function AdminSettingsPage() {
  const [tab, setTab] = useState<"site" | "theme">("site");
  const [site, setSite] = useState<Site>({ title: "", description: "", logoUrl: "", faviconUrl: "" });
  const [themeVal, setThemeVal] = useState<ThemeValue>({ preset: "ivory", mode: "system", overrides: {} });
  const [savingSite, setSavingSite] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const { theme, mode, setTheme, setMode } = useTheme();

  useEffect(() => {
    fetch("/api/settings?key=site").then((r) => r.json()).then((d) => d && setSite(d));
    fetch("/api/settings?key=theme").then((r) => r.json()).then((d) => d && setThemeVal(d));
  }, []);

  async function saveSite() {
    setSavingSite(true);
    const r = await fetch("/api/settings", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "site", value: site }),
    });
    setSavingSite(false);
    if (!r.ok) { toast.error("Save failed"); return; }
    toast.success("Site settings saved");
  }

  async function saveTheme() {
    setSavingTheme(true);
    const r = await fetch("/api/settings", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "theme", value: themeVal }),
    });
    setSavingTheme(false);
    if (!r.ok) { toast.error("Save failed"); return; }
    toast.success("Theme saved");
  }

  function applyThemePreview() {
    setTheme(themeVal.preset);
    setMode(themeVal.mode);
    applyColorOverrides(themeVal.overrides);
  }

  function setOverride(key: string, value: string) {
    setThemeVal({ ...themeVal, overrides: { ...themeVal.overrides, [key]: value } });
  }
  function clearOverride(key: string) {
    const next = { ...themeVal.overrides };
    delete next[key];
    setThemeVal({ ...themeVal, overrides: next });
  }

  return (
    <div className="max-w-4xl">
      <h1 className="mb-6 text-3xl font-semibold">Settings</h1>

      <div className="mb-6 flex gap-2 border-b border-border">
        {(["site", "theme"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}>
            {t === "site" ? "Site" : "Theme Studio"}
          </button>
        ))}
      </div>

      {tab === "site" && (
        <Card className="space-y-3">
          <div>
            <label className="text-sm font-medium">Site Title</label>
            <Input value={site.title} onChange={(e) => setSite({ ...site, title: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">Description</label>
            <Textarea value={site.description} onChange={(e) => setSite({ ...site, description: e.target.value })} />
          </div>
          <ImageUploader label="Logo" value={site.logoUrl}
            onChange={(url) => setSite({ ...site, logoUrl: url })} />
          <ImageUploader label="Favicon" value={site.faviconUrl} accept="image/*"
            onChange={(url) => setSite({ ...site, faviconUrl: url })} />
          <div className="flex justify-end pt-2">
            <Button onClick={saveSite} disabled={savingSite}>{savingSite ? "Saving…" : "Save Site"}</Button>
          </div>
        </Card>
      )}

      {tab === "theme" && (
        <div className="space-y-4">
          <Card>
            <h2 className="mb-3 text-lg font-semibold">Default Theme</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {PRESETS.map((p) => (
                <button key={p} type="button"
                  onClick={() => setThemeVal({ ...themeVal, preset: p })}
                  className={`rounded-lg border p-3 text-left text-sm ${
                    themeVal.preset === p ? "border-primary bg-primary/10" : "border-border"
                  }`}>
                  <div className="font-medium capitalize">{p}</div>
                  <div className="text-xs text-muted-foreground">Theme preset</div>
                </button>
              ))}
            </div>
            <div className="mt-4">
              <label className="text-sm font-medium">Default Mode</label>
              <div className="mt-1 flex gap-2">
                {(["light", "dark", "system"] as const).map((m) => (
                  <Button key={m} size="sm"
                    variant={themeVal.mode === m ? "primary" : "outline"}
                    onClick={() => setThemeVal({ ...themeVal, mode: m })}>
                    {m}
                  </Button>
                ))}
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" onClick={applyThemePreview}>Preview Live</Button>
              <Button onClick={saveTheme} disabled={savingTheme}>
                {savingTheme ? "Saving…" : "Save Theme"}
              </Button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Current admin preview: <Badge>{theme}</Badge> <Badge>{mode}</Badge>
            </p>
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-semibold">Color Overrides (optional)</h2>
            <p className="mb-3 text-sm text-muted-foreground">
              Override individual tokens for the selected preset. Use CSS color values like
              <code className="mx-1 rounded bg-muted px-1 py-0.5 text-xs">hsl(28 55% 42%)</code>
              or <code className="mx-1 rounded bg-muted px-1 py-0.5 text-xs">#c08a3e</code>.
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {OVERRIDES.map((k) => (
                <div key={k} className="rounded-md border border-border p-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium capitalize">{k}</label>
                    {themeVal.overrides[k] && (
                      <button type="button" className="text-xs text-danger" onClick={() => clearOverride(k)}>
                        clear
                      </button>
                    )}
                  </div>
                  <Input
                    value={themeVal.overrides[k] ?? ""}
                    onChange={(e) => setOverride(k, e.target.value)}
                    placeholder={`--${k}`}
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}