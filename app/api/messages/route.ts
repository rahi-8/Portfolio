import { NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Message } from "@/models";
import { requireAdmin } from "@/lib/auth";

const MessageSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().max(200),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(5000),
});

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const unread = searchParams.get("unread");
  const q = searchParams.get("q");
  const filter: Record<string, unknown> = {};
  if (unread === "true") filter.read = false;
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { subject: { $regex: q, $options: "i" } },
    ];
  }
  const docs = await Message.find(filter).sort({ createdAt: -1 }).lean();
  return Response.json(docs);
}

// PUBLIC: contact form submission
export async function POST(req: NextRequest) {
  await dbConnect();
  const body = await req.json().catch(() => null);
  const parsed = MessageSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }
  const doc = await Message.create(parsed.data);
  return Response.json({ ok: true, id: doc._id }, { status: 201 });
}