"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Textarea, Card, Modal } from "@/components/ui";
import { ArrayInput } from "@/components/array-input";
import { Pencil, Trash2, Plus } from "lucide-react";

type Education = {
  _id?: string;
  institution: string;
  degree: string;
  department?: string;
  startDate: string;
  endDate?: string;
  session?: string;
  description?: string;
  achievements: string[];
};

const empty: Education = {
  institution: "", degree: "", department: "",
  startDate: "", endDate: "", session: "", description: "",
  achievements: [],
};

export default function AdminEducationPage() {
  const [items, setItems] = useState<Education[]>([]);
  const [editing, setEditing] = useState<Education | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const r = await fetch("/api/education");
    setItems(await r.json());
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    setSaving(true);
    const method = editing._id ? "PUT" : "POST";
    const url = editing._id ? `/api/education/${editing._id}` : "/api/education";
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
    if (!confirm("Delete this record?")) return;
    const r = await fetch(`/api/education/${id}`, { method: "DELETE" });
    if (!r.ok) { toast.error("Delete failed"); return; }
    toast.success("Deleted");
    load();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Education</h1>
        <Button onClick={() => setEditing({ ...empty })}><Plus size={16} /> New Record</Button>
      </div>

      {loading ? <p>Loading…</p> : items.length === 0 ? (
        <Card><p className="text-muted-foreground">No education records yet.</p></Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-surface">
              <tr>
                <th className="p-3 text-left">Institution</th>
                <th className="p-3 text-left">Degree</th>
                <th className="p-3 text-left">Period</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((e) => (
                <tr key={e._id} className="border-b border-border last:border-0">
                  <td className="p-3">{e.institution}</td>
                  <td className="p-3">{e.degree}</td>
                  <td className="p-3 text-muted-foreground">{e.startDate} → {e.endDate ?? "Present"}</td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => setEditing({ ...e })}><Pencil size={14} /></Button>
                    <Button size="sm" variant="ghost" onClick={() => remove(e._id!)}><Trash2 size={14} /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {editing && (
        <Modal open onClose={() => setEditing(null)} title={editing._id ? "Edit Education" : "New Education"}>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Institution</label>
              <Input value={editing.institution} onChange={(e) => setEditing({ ...editing, institution: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Degree</label>
                <Input value={editing.degree} onChange={(e) => setEditing({ ...editing, degree: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium">Department</label>
                <Input value={editing.department ?? ""} onChange={(e) => setEditing({ ...editing, department: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Start date</label>
                <Input value={editing.startDate} onChange={(e) => setEditing({ ...editing, startDate: e.target.value })} placeholder="2020-01" />
              </div>
              <div>
                <label className="text-sm font-medium">End date</label>
                <Input value={editing.endDate ?? ""} onChange={(e) => setEditing({ ...editing, endDate: e.target.value })} placeholder="2024-12 or leave blank" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Session</label>
              <Input value={editing.session ?? ""} onChange={(e) => setEditing({ ...editing, session: e.target.value })} placeholder="2020–2024" />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <ArrayInput label="Achievements" value={editing.achievements}
              onChange={(v) => setEditing({ ...editing, achievements: v })} />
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