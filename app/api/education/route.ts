import { NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Education } from "@/models";
import { requireAdmin } from "@/lib/auth";

const EducationSchema = z.object({
  institution: z.string().min(1).max(200),
  degree: z.string().min(1).max(200),
  department: z.string().max(200).optional().or(z.literal("")),
  startDate: z.string().min(1),
  endDate: z.string().optional().or(z.literal("")),
  session: z.string().max(100).optional().or(z.literal("")),
  description: z.string().max(2000).optional().or(z.literal("")),
  achievements: z.array(z.string()).default([]),
});

export async function GET() {
  await dbConnect();
  const docs = await Education.find().sort({ startDate: -1 }).lean();
  return Response.json(docs);
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const body = await req.json().catch(() => null);
  const parsed = EducationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }
  const doc = await Education.create(parsed.data);
  return Response.json(doc, { status: 201 });
}