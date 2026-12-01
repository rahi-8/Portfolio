"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

type Theme = "ivory" | "midnight" | "aurora" | "sunset";
type Mode = "light" | "dark" | "system";
type Ctx = { theme: Theme; mode: Mode; setTheme: (t: Theme) => void; setMode: (m: Mode) => void };
const ThemeCtx = createContext<Ctx | null>(null);

function apply(theme: Theme, mode: Mode) {
  const resolved = mode === "system"
    ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : mode;
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.mode = resolved;
  localStorage.setItem("theme", theme);
  localStorage.setItem("mode", mode);
}

const overrideKeys = ["primary", "accent", "background", "surface", "foreground", "border"] as const;
const allowedOverrideKeys = new Set<string>(overrideKeys);

function colorToHslChannels(value: string) {
  if (!CSS.supports("color", value)) return null;

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Could not create a canvas context to parse theme colors");

  context.fillStyle = value;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
  if (alpha !== 255) return null;

  const r = red / 255;
  const g = green / 255;
  const b = blue / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;

  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue = (hue * 60 + 360) % 360;
  }

  return `${hue.toFixed(1)} ${(
    saturation * 100
  ).toFixed(1)}% ${(lightness * 100).toFixed(1)}%`;
}

export function applyColorOverrides(overrides: Record<string, string>) {
  const root = document.documentElement;
  overrideKeys.forEach((key) => root.style.removeProperty(`--${key}`));

  for (const [key, value] of Object.entries(overrides)) {
    if (!allowedOverrideKeys.has(key) || !value) continue;
    const channels = colorToHslChannels(value);
    if (!channels) {
      toast.error(`Invalid color for ${key}. Use an opaque CSS color such as #c08a3e or hsl(28 55% 42%).`);
      continue;
    }
    root.style.setProperty(`--${key}`, channels);
  }
}

async function applyRemoteOverrides() {
  try {
    const r = await fetch("/api/settings?key=theme", { cache: "no-store" });
    if (!r.ok) return;
    const data = (await r.json()) as { overrides?: Record<string, string> } | null;
    if (!data?.overrides) return;
    applyColorOverrides(data.overrides);
  } catch (error) {
    console.error("Failed to load theme overrides", error);
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("ivory");
  const [mode, setModeState] = useState<Mode>("system");

  useEffect(() => {
    const t = (localStorage.getItem("theme") as Theme) ?? "ivory";
    const m = (localStorage.getItem("mode") as Mode) ?? "system";
    setThemeState(t); setModeState(m); apply(t, m);
    applyRemoteOverrides();

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply(t, "system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const setTheme = (t: Theme) => { setThemeState(t); apply(t, mode); };
  const setMode = (m: Mode) => { setModeState(m); apply(theme, m); };

  return <ThemeCtx.Provider value={{ theme, mode, setTheme, setMode }}>{children}</ThemeCtx.Provider>;
}
export function useTheme() {
  const c = useContext(ThemeCtx);
  if (!c) throw new Error("useTheme outside ThemeProvider");
  return c;
}