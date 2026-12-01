"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, Input, Card, Badge, Modal } from "@/components/ui";
import { Trash2, Mail, MailOpen, Search } from "lucide-react";

type Message = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export default function AdminMessagesPage() {
  const [items, setItems] = useState<Message[]>([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [selected, setSelected] = useState<Message | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (filter === "unread") params.set("unread", "true");
    const r = await fetch(`/api/messages?${params}`);
    setItems(await r.json());
    setLoading(false);
  }
  useEffect(() => { load(); }, [q, filter]);

  async function open(m: Message) {
    setSelected(m);
    if (!m.read) {
      await fetch(`/api/messages/${m._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: true }),
      });
      load();
    }
  }

  async function toggleRead(m: Message) {
    const r = await fetch(`/api/messages/${m._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: !m.read }),
    });
    if (!r.ok) { toast.error("Update failed"); return; }
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this message?")) return;
    const r = await fetch(`/api/messages/${id}`, { method: "DELETE" });
    if (!r.ok) { toast.error("Delete failed"); return; }
    toast.success("Deleted");
    setSelected(null);
    load();
  }

  const unreadCount = items.filter((m) => !m.read).length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-semibold">Messages</h1>
          {unreadCount > 0 && <Badge variant="accent">{unreadCount} unread</Badge>}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, email, subject" className="w-64 pl-8" />
          </div>
          <Button variant={filter === "unread" ? "primary" : "outline"} size="sm"
            onClick={() => setFilter(filter === "all" ? "unread" : "all")}>
            {filter === "unread" ? "Showing Unread" : "All"}
          </Button>
        </div>
      </div>

      {loading ? <p>Loading…</p> : items.length === 0 ? (
        <Card><p className="text-muted-foreground">No messages.</p></Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-surface">
              <tr>
                <th className="w-8 p-3"></th>
                <th className="p-3 text-left">From</th>
                <th className="p-3 text-left">Subject</th>
                <th className="p-3 text-left">Received</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((m) => (
                <tr key={m._id}
                  className={`cursor-pointer border-b border-border last:border-0 ${m.read ? "" : "bg-primary/5 font-medium"}`}
                  onClick={() => open(m)}>
                  <td className="p-3">{m.read ? <MailOpen size={14} /> : <Mail size={14} className="text-primary" />}</td>
                  <td className="p-3">
                    <div>{m.name}</div>
                    <div className="text-xs text-muted-foreground">{m.email}</div>
                  </td>
                  <td className="p-3">{m.subject}</td>
                  <td className="p-3 text-muted-foreground">{new Date(m.createdAt).toLocaleString()}</td>
                  <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant="ghost" onClick={() => toggleRead(m)}>
                      {m.read ? <Mail size={14} /> : <MailOpen size={14} />}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => remove(m._id)}>
                      <Trash2 size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {selected && (
        <Modal open onClose={() => setSelected(null)} title={selected.subject}>
          <div className="space-y-3">
            <div className="rounded-md bg-surface p-3 text-sm">
              <div><strong>From:</strong> {selected.name} &lt;{selected.email}&gt;</div>
              <div><strong>Received:</strong> {new Date(selected.createdAt).toLocaleString()}</div>
            </div>
            <div className="whitespace-pre-wrap text-sm">{selected.message}</div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="danger" onClick={() => remove(selected._id)}><Trash2 size={14} /> Delete</Button>
              <a href={`mailto:${selected.email}?subject=Re: ${selected.subject}`}>
                <Button>Reply by Email</Button>
              </a>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}