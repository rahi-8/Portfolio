import { NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Skill } from "@/models";
import { requireAdmin } from "@/lib/auth";

const SkillSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.string().min(1).max(100),
  icon: z.string().optional().or(z.literal("")),
  proficiency: z.number().min(0).max(100).optional(),
  order: z.number().default(0),
});

export async function GET() {
  await dbConnect();
  const docs = await Skill.find().sort({ category: 1, order: 1 }).lean();
  return Response.json(docs);
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const body = await req.json().catch(() => null);
  const parsed = SkillSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }
  const doc = await Skill.create(parsed.data);
  return Response.json(doc, { status: 201 });
}