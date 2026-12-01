import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/db";
import { Experience } from "@/models";
import { requireAdmin } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid body" }, { status: 400 });
  const doc = await Experience.findByIdAndUpdate(id, body, { new: true, runValidators: true });
  if (!doc) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(doc);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const { id } = await params;
  const doc = await Experience.findByIdAndDelete(id);
  if (!doc) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ok: true });
}