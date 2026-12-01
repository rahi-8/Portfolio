"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Select, Card, Badge, Modal } from "@/components/ui";
import { Pencil, Trash2, Plus } from "lucide-react";

type Skill = {
  _id?: string;
  name: string;
  category: string;
  icon?: string;
  proficiency?: number;
  order: number;
};

const empty: Skill = { name: "", category: "", icon: "", order: 0 };

const CATEGORIES = [
  "Frontend", "Backend", "Database", "Language",
  "Framework", "DevOps", "Tool", "Design", "Other",
];

export default function AdminSkillsPage() {
  const [items, setItems] = useState<Skill[]>([]);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const r = await fetch("/api/skills");
    setItems(await r.json());
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    const method = editing._id ? "PUT" : "POST";
    const url = editing._id ? `/api/skills/${editing._id}` : "/api/skills";
    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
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
    if (!confirm("Delete this skill?")) return;
    const r = await fetch(`/api/skills/${id}`, { method: "DELETE" });
    if (!r.ok) { toast.error("Delete failed"); return; }
    toast.success("Deleted");
    load();
  }

  // group by category for cleaner display
  const grouped: Record<string, Skill[]> = {};
  items.forEach((s) => { (grouped[s.category] ??= []).push(s); });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Skills</h1>
        <Button onClick={() => setEditing({ ...empty })}><Plus size={16} /> New Skill</Button>
      </div>

      {loading ? <p>Loading…</p> : items.length === 0 ? (
        <Card><p className="text-muted-foreground">No skills yet.</p></Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([cat, list]) => (
            <Card key={cat}>
              <h2 className="mb-3 text-lg font-medium">{cat}</h2>
              <ul className="divide-y divide-border">
                {list.map((s) => (
                  <li key={s._id} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <span>{s.name}</span>
                      {typeof s.proficiency === "number" && (
                        <Badge>{s.proficiency}%</Badge>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setEditing({ ...s })}><Pencil size={14} /></Button>
                      <Button size="sm" variant="ghost" onClick={() => remove(s._id!)}><Trash2 size={14} /></Button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      {editing && (
        <Modal open onClose={() => setEditing(null)} title={editing._id ? "Edit Skill" : "New Skill"}>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Category</label>
              <Select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                <option value="">— Select —</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Proficiency (0–100)</label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={editing.proficiency ?? ""}
                  onChange={(e) => setEditing({
                    ...editing,
                    proficiency: e.target.value === "" ? undefined : Number(e.target.value),
                  })}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Order</label>
                <Input type="number" value={editing.order}
                  onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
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