"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Input, Textarea, Button } from "./ui";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    const r = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSending(false);
    if (!r.ok) {
      toast.error("Could not send. Please try again.");
      return;
    }
    setSent(true);
    setForm({ name: "", email: "", subject: "", message: "" });
    toast.success("Message sent!");
  }

  if (sent) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <h2 className="text-2xl font-semibold">Thanks!</h2>
        <p className="mt-2 text-muted-foreground">I&apos;ll get back to you soon.</p>
        <Button className="mt-6" variant="outline" onClick={() => setSent(false)}>Send another</Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="text-sm font-medium">Name</label>
        <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div>
        <label className="text-sm font-medium">Email</label>
        <Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div>
        <label className="text-sm font-medium">Subject</label>
        <Input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
      </div>
      <div>
        <label className="text-sm font-medium">Message</label>
        <Textarea required className="min-h-40" value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })} />
      </div>
      <Button type="submit" disabled={sending} className="w-full">
        {sending ? "Sending…" : "Send Message"}
      </Button>
    </form>
  );
}