"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Textarea, Card } from "@/components/ui";
import { Plus, Trash2 } from "lucide-react";
import { ImageUploader } from "@/components/image-uploader";

type Social = { label: string; url: string };
type Profile = {
  name: string;
  title: string;
  bio: string;
  intro: string;
  email: string;
  phone?: string;
  location?: string;
  avatarUrl?: string;
  cvUrl?: string;
  available: boolean;
  socials: Social[];
};

const empty: Profile = {
  name: "", title: "", bio: "", intro: "", email: "",
  phone: "", location: "", avatarUrl: "", cvUrl: "",
  available: true, socials: [],
};

export default function AdminProfilePage() {
  const [p, setP] = useState<Profile>(empty);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile").then((r) => r.json()).then((d) => {
      if (d) setP({ ...empty, ...d, socials: d.socials ?? [] });
      setLoading(false);
    });
  }, []);

  async function save() {
    setSaving(true);
    const r = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
    setSaving(false);
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      toast.error(err.error ?? "Save failed");
      return;
    }
    toast.success("Profile saved");
  }

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setP({ ...p, [key]: value });
  }

  if (loading) return <p>Loading…</p>;

  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-3xl font-semibold">Profile</h1>

      <Card className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Name</label>
            <Input value={p.name} onChange={(e) => update("name", e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Title</label>
            <Input value={p.title} onChange={(e) => update("title", e.target.value)} />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Intro (homepage hero subtitle)</label>
          <Textarea value={p.intro} onChange={(e) => update("intro", e.target.value)} />
        </div>

        <div>
          <label className="text-sm font-medium">Bio (about page)</label>
          <Textarea className="min-h-32" value={p.bio} onChange={(e) => update("bio", e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Email</label>
            <Input type="email" value={p.email} onChange={(e) => update("email", e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Phone</label>
            <Input value={p.phone ?? ""} onChange={(e) => update("phone", e.target.value)} />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Location</label>
          <Input value={p.location ?? ""} onChange={(e) => update("location", e.target.value)} placeholder="City, Country" />
        </div>

        <ImageUploader
  label="Avatar"
  value={p.avatarUrl}
  onChange={(url) => update("avatarUrl", url)}
/>
<ImageUploader
  label="CV (PDF)"
  value={p.cvUrl}
  accept="application/pdf"
  onChange={(url) => update("cvUrl", url)}
/>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={p.available}
            onChange={(e) => update("available", e.target.checked)} />
          Available for work (shows green dot on homepage)
        </label>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium">Social Links</label>
            <Button size="sm" variant="outline"
              onClick={() => update("socials", [...p.socials, { label: "", url: "" }])}>
              <Plus size={14} /> Add
            </Button>
          </div>
          <div className="space-y-2">
            {p.socials.map((s, i) => (
              <div key={i} className="flex gap-2">
                <Input placeholder="Label (e.g. GitHub)" value={s.label}
                  onChange={(e) => {
                    const next = [...p.socials];
                    next[i] = { ...next[i], label: e.target.value };
                    update("socials", next);
                  }} />
                <Input placeholder="https://..." value={s.url}
                  onChange={(e) => {
                    const next = [...p.socials];
                    next[i] = { ...next[i], url: e.target.value };
                    update("socials", next);
                  }} />
                <Button size="sm" variant="ghost"
                  onClick={() => update("socials", p.socials.filter((_, j) => j !== i))}>
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
            {p.socials.length === 0 && <p className="text-sm text-muted-foreground">No social links yet.</p>}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save Profile"}</Button>
        </div>
      </Card>
    </div>
  );
}