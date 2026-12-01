import { NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Profile } from "@/models";
import { requireAdmin } from "@/lib/auth";

const ProfileSchema = z.object({
  name: z.string().min(1).max(100),
  title: z.string().min(1).max(200),
  bio: z.string().max(3000).optional().default(""),
  intro: z.string().max(1000).optional().default(""),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(50).optional().or(z.literal("")),
  location: z.string().max(200).optional().or(z.literal("")),
  avatarUrl: z.string().url().optional().or(z.literal("")),
  cvUrl: z.string().url().optional().or(z.literal("")),
  available: z.boolean().default(true),
  socials: z.array(z.object({
    label: z.string().min(1).max(50),
    url: z.string().url(),
  })).default([]),
});

export async function GET() {
  await dbConnect();
  const doc = await Profile.findOne().lean();
  return Response.json(doc);
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const body = await req.json().catch(() => null);
  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }
  const doc = await Profile.findOneAndUpdate(
    {},
    parsed.data,
    { new: true, upsert: true, runValidators: true }
  );
  return Response.json(doc);
}