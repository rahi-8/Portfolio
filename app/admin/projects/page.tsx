"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Textarea, Select, Card, Badge, Modal } from "@/components/ui";
import { Pencil, Trash2, Plus } from "lucide-react";
import { ImageUploader } from "@/components/image-uploader";

type Screenshot = { url: string; publicId?: string };
type Project = {
  _id?: string; title: string; slug: string; excerpt: string; description: string;
  coverImageUrl: string; coverImagePublicId?: string;
  screenshots: Screenshot[]; technologies: string[]; categories: string[];
  status: "draft" | "published"; featured: boolean; order: number;
  githubUrl?: string; liveUrl?: string; year?: number;
};

const empty: Project = {
  title: "", slug: "", excerpt: "", description: "",
  coverImageUrl: "", screenshots: [], technologies: [], categories: [],
  status: "draft", featured: false, order: 0,
};

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function AdminProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [editing, setEditing] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const r = await fetch("/api/projects");
    setItems(await r.json());
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openNew() { setEditing({ ...empty }); }
  function openEdit(p: Project) { setEditing({ ...p }); }

  async function save() {
    if (!editing) return;
    setSaving(true);
    const payload = {
      ...editing,
      slug: editing.slug || slugify(editing.title),
      technologies: editing.technologies.filter(Boolean),
      categories: editing.categories.filter(Boolean),
    };
    const method = editing._id ? "PUT" : "POST";
    const url = editing._id ? `/api/projects/${editing._id}` : "/api/projects";
    const r = await fetch(url, {
      method, headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      toast.error(err.error ?? "Save failed");
      return;
    }
    toast.success("Saved");
    setEditing(null);
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this project?")) return;
    const r = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (!r.ok) { toast.error("Delete failed"); return; }
    toast.success("Deleted");
    load();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Projects</h1>
        <Button onClick={openNew}><Plus size={16} /> New Project</Button>
      </div>

      {loading ? <p>Loading…</p> : items.length === 0 ? (
        <Card><p className="text-muted-foreground">No projects yet.</p></Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-surface">
              <tr>
                <th className="p-3 text-left">Title</th>
                <th className="p-3 text-left">Slug</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Featured</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id} className="border-b border-border last:border-0">
                  <td className="p-3">{p.title}</td>
                  <td className="p-3 text-muted-foreground">{p.slug}</td>
                  <td className="p-3"><Badge variant={p.status === "published" ? "success" : "default"}>{p.status}</Badge></td>
                  <td className="p-3">{p.featured ? "★" : "—"}</td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(p)}><Pencil size={14} /></Button>
                    <Button size="sm" variant="ghost" onClick={() => remove(p._id!)}><Trash2 size={14} /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {editing && (
        <Modal open onClose={() => setEditing(null)} title={editing._id ? "Edit Project" : "New Project"}>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Title</label>
              <Input value={editing.title}
                onChange={(e) => setEditing({
                  ...editing, title: e.target.value,
                  slug: editing._id ? editing.slug : slugify(e.target.value),
                })} />
            </div>
            <div>
              <label className="text-sm font-medium">Slug</label>
              <Input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
            </div>
            <ImageUploader
  label="Cover Image"
  value={editing.coverImageUrl}
  onChange={(url) => setEditing({ ...editing, coverImageUrl: url })}
/>
            <div>
              <label className="text-sm font-medium">Excerpt</label>
              <Textarea value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea className="min-h-32" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Technologies (comma-separated)</label>
              <Input value={editing.technologies.join(", ")}
                onChange={(e) => setEditing({ ...editing, technologies: e.target.value.split(",").map(s => s.trim()) })} />
            </div>
            <div>
              <label className="text-sm font-medium">Categories (comma-separated)</label>
              <Input value={editing.categories.join(", ")}
                onChange={(e) => setEditing({ ...editing, categories: e.target.value.split(",").map(s => s.trim()) })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">GitHub URL</label>
                <Input value={editing.githubUrl ?? ""} onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium">Live URL</label>
                <Input value={editing.liveUrl ?? ""} onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-medium">Status</label>
                <Select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as "draft" | "published" })}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Order</label>
                <Input type="number" value={editing.order} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-sm font-medium">Featured</label>
                <label className="flex h-10 items-center gap-2">
                  <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />
                  <span className="text-sm">Show on homepage</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}