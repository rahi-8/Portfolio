"use client";
import { useState } from "react";
import { Button, Input } from "./ui";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";

export function ImageUploader({
  value, onChange, label, accept = "image/*",
}: {
  value?: string;
  onChange: (url: string, publicId?: string) => void;
  label: string;
  accept?: string;
}) {
  const [uploading, setUploading] = useState(false);

  async function upload(file: File) {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    setUploading(false);
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      toast.error(err.error ?? "Upload failed");
      return;
    }
    const data = await r.json();
    onChange(data.url, data.publicId);
    toast.success("Uploaded");
  }

  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <div className="mt-1 flex items-start gap-3">
        {value ? (
          <div className="relative h-20 w-20 overflow-hidden rounded-md border border-border bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="preview" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute right-0 top-0 rounded-bl bg-black/60 p-0.5 text-white"
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-md border border-dashed border-border text-muted-foreground">
            <Upload size={20} />
          </div>
        )}
        <div className="flex-1 space-y-2">
          <Input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="https://… or upload" />
          <label className="inline-block">
            <input
              type="file" accept={accept} className="hidden"
              onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            />
            <Button type="button" variant="outline" size="sm" disabled={uploading}>
              {uploading ? "Uploading…" : "Choose File"}
            </Button>
          </label>
        </div>
      </div>
    </div>
  );
}