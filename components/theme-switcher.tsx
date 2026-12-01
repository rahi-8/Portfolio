"use client";
import { useTheme } from "./providers";
import { Button } from "./ui";
import { Moon, Sun, Monitor } from "lucide-react";

const themes = [
  { id: "ivory" as const, label: "Ivory" },
  { id: "midnight" as const, label: "Midnight" },
  { id: "aurora" as const, label: "Aurora" },
  { id: "sunset" as const, label: "Sunset" },
];

export function ThemeSwitcher() {
  const { theme, mode, setTheme, setMode } = useTheme();
  return (
    <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
      {themes.map((t) => (
        <button key={t.id} onClick={() => setTheme(t.id)}
          className={`rounded-full px-2 py-1 text-xs ${theme === t.id ? "bg-primary text-primary-foreground" : "hover:bg-surface"}`}>
          {t.label}
        </button>
      ))}
      <div className="ml-1 flex border-l border-border pl-1">
        <Button size="sm" variant="ghost" onClick={() => setMode("light")}><Sun size={14} /></Button>
        <Button size="sm" variant="ghost" onClick={() => setMode("dark")}><Moon size={14} /></Button>
        <Button size="sm" variant="ghost" onClick={() => setMode("system")}><Monitor size={14} /></Button>
      </div>
    </div>
  );
}