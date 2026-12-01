import { NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Service } from "@/models";
import { requireAdmin } from "@/lib/auth";

const ServiceSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(1000),
  features: z.array(z.string()).default([]),
  icon: z.string().optional().or(z.literal("")),
  price: z.string().max(100).optional().or(z.literal("")),
  visible: z.boolean().default(true),
  order: z.number().default(0),
});

export async function GET(req: NextRequest) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all") === "true";
  const filter = all ? {} : { visible: true };
  const docs = await Service.find(filter).sort({ order: 1, createdAt: -1 }).lean();
  return Response.json(docs);
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const body = await req.json().catch(() => null);
  const parsed = ServiceSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }
  const doc = await Service.create(parsed.data);
  return Response.json(doc, { status: 201 });
}