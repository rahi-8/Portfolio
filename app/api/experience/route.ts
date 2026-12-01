import { NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Experience } from "@/models";
import { requireAdmin } from "@/lib/auth";

const ExperienceSchema = z.object({
  organization: z.string().min(1).max(200),
  position: z.string().min(1).max(200),
  employmentType: z.string().max(100).optional().or(z.literal("")),
  startDate: z.string().min(1),
  endDate: z.string().optional().or(z.literal("")),
  current: z.boolean().default(false),
  responsibilities: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
});

export async function GET() {
  await dbConnect();
  const docs = await Experience.find().sort({ startDate: -1 }).lean();
  return Response.json(docs);
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const body = await req.json().catch(() => null);
  const parsed = ExperienceSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }
  const doc = await Experience.create(parsed.data);
  return Response.json(doc, { status: 201 });
}