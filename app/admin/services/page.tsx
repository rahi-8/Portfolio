"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Textarea, Card, Badge, Modal } from "@/components/ui";
import { ArrayInput } from "@/components/array-input";
import { Pencil, Trash2, Plus } from "lucide-react";

type Service = {
  _id?: string;
  title: string;
  description: string;
  features: string[];
  icon?: string;
  price?: string;
  visible: boolean;
  order: number;
};

const empty: Service = { title: "", description: "", features: [], icon: "", price: "", visible: true, order: 0 };

export default function AdminServicesPage() {
  const [items, setItems] = useState<Service[]>([]);
  const [editing, setEditing] = useState<Service | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const r = await fetch("/api/services?all=true");
    setItems(await r.json());
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    const method = editing._id ? "PUT" : "POST";
    const url = editing._id ? `/api/services/${editing._id}` : "/api/services";
    const r = await fetch(url, {
      method, headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setSaving(false);
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      toast.error(err.error ?? "Save failed"); return;
    }
    toast.success("Saved"); setEditing(null); load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this service?")) return;
    const r = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (!r.ok) { toast.error("Delete failed"); return; }
    toast.success("Deleted"); load();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Services</h1>
        <Button onClick={() => setEditing({ ...empty })}><Plus size={16} /> New Service</Button>
      </div>

      {loading ? <p>Loading…</p> : items.length === 0 ? (
        <Card><p className="text-muted-foreground">No services yet.</p></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((s) => (
            <Card key={s._id}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold">{s.title}</h2>
                    {!s.visible && <Badge variant="danger">Hidden</Badge>}
                    {s.price && <Badge>{s.price}</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
                  {s.features.length > 0 && (
                    <ul className="mt-2 list-disc pl-5 text-sm">
                      {s.features.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setEditing({ ...s })}><Pencil size={14} /></Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(s._id!)}><Trash2 size={14} /></Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {editing && (
        <Modal open onClose={() => setEditing(null)} title={editing._id ? "Edit Service" : "New Service"}>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Title</label>
              <Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <ArrayInput label="Features" value={editing.features}
              onChange={(v) => setEditing({ ...editing, features: v })} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Price (optional)</label>
                <Input value={editing.price ?? ""} onChange={(e) => setEditing({ ...editing, price: e.target.value })} placeholder="From $500" />
              </div>
              <div>
                <label className="text-sm font-medium">Order</label>
                <Input type="number" value={editing.order}
                  onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={editing.visible}
                onChange={(e) => setEditing({ ...editing, visible: e.target.checked })} />
              Visible on public site
            </label>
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