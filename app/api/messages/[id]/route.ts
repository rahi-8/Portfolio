import { NextRequest } from "next/server";
import { dbConnect } from "@/lib/db";
import { Message } from "@/models";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body || typeof body.read !== "boolean") {
    return Response.json({ error: "Expected { read: boolean }" }, { status: 400 });
  }
  const doc = await Message.findByIdAndUpdate(id, { read: body.read }, { new: true });
  if (!doc) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(doc);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const { id } = await params;
  const doc = await Message.findByIdAndDelete(id);
  if (!doc) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ok: true });
}