import { NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Project } from "@/models";
import { requireAdmin } from "@/lib/auth";

const CreateSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/),
  excerpt: z.string().max(500).optional().default(""),
  description: z.string().optional().default(""),
  coverImageUrl: z.string().url(),
  coverImagePublicId: z.string().optional(),
  screenshots: z.array(z.object({ url: z.string().url(), publicId: z.string().optional() })).optional().default([]),
  technologies: z.array(z.string()).optional().default([]),
  categories: z.array(z.string()).optional().default([]),
  status: z.enum(["draft", "published"]).default("draft"),
  featured: z.boolean().default(false),
  order: z.number().default(0),
  githubUrl: z.string().url().optional().or(z.literal("")),
  liveUrl: z.string().url().optional().or(z.literal("")),
  year: z.number().int().optional(),
});

export async function GET(req: NextRequest) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const featured = searchParams.get("featured");
  const q = searchParams.get("q");
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (featured === "true") filter.featured = true;
  if (q) filter.title = { $regex: q, $options: "i" };
  const docs = await Project.find(filter).sort({ order: 1, createdAt: -1 }).lean();
  return Response.json(docs);
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;
  await dbConnect();
  const body = await req.json().catch(() => null);
  const parsed = CreateSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  try {
    const doc = await Project.create(parsed.data);
    return Response.json(doc, { status: 201 });
  } catch (e: unknown) {
    const err = e as { code?: number; message?: string };
    if (err.code === 11000) return Response.json({ error: "Slug already exists" }, { status: 409 });
    return Response.json({ error: err.message ?? "Server error" }, { status: 500 });
  }
}