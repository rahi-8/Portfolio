"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Card, Badge } from "@/components/ui";
import { Copy, Trash2, Search } from "lucide-react";

type Media = {
  _id: string;
  url: string;
  publicId: string;
  filename: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
};

function humanSize(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
}

export default function AdminMediaPage() {
  const [items, setItems] = useState<Media[]>([]);
  const [q, setQ] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const r = await fetch(`/api/media${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    setItems(await r.json());
    setLoading(false);
  }
  useEffect(() => { load(); }, [q]);

  async function upload(files: FileList) {
    setUploading(true);
    let ok = 0, fail = 0;
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      if (r.ok) ok++; else fail++;
    }
    setUploading(false);
    if (ok) toast.success(`${ok} file(s) uploaded`);
    if (fail) toast.error(`${fail} file(s) failed`);
    load();
  }

  async function remove(m: Media) {
    if (!confirm(`Delete "${m.filename}"? This also removes it from Cloudinary.`)) return;
    const r = await fetch(`/api/media/${m._id}`, { method: "DELETE" });
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      toast.error(err.error ?? "Delete failed"); return;
    }
    toast.success("Deleted"); load();
  }

  function copy(url: string) {
    navigator.clipboard.writeText(url);
    toast.success("URL copied");
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Media Library</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search filename" className="w-64 pl-8" />
          </div>
          <label>
            <input type="file" multiple accept="image/*" className="hidden"
              onChange={(e) => e.target.files && upload(e.target.files)} />
            <Button disabled={uploading}>{uploading ? "Uploading…" : "Upload Files"}</Button>
          </label>
        </div>
      </div>

      {loading ? <p>Loading…</p> : items.length === 0 ? (
        <Card><p className="text-muted-foreground">No media yet. Upload your first image.</p></Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          {items.map((m) => (
            <Card key={m._id} className="flex flex-col gap-2 p-3">
              <div className="aspect-square overflow-hidden rounded-md bg-surface">
                {m.format === "pdf" || m.url.endsWith(".pdf") ? (
                  <div className="flex h-full items-center justify-center text-xs">PDF</div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={m.url} alt={m.filename} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="truncate text-xs font-medium" title={m.filename}>{m.filename}</div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{humanSize(m.bytes)}</span>
                <Badge>{m.format.toUpperCase()}</Badge>
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => copy(m.url)} title="Copy URL">
                  <Copy size={14} />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => remove(m)} title="Delete">
                  <Trash2 size={14} />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}